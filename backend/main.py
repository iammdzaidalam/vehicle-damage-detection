from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import io

from backend.model import run_inference
from backend.schemas import AnalysisResponse, DetectionResult, BoundingBox

app = FastAPI(title="Vehicle Damage Detection API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development; restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def health_check():
    return {"status": "ok", "message": "Vehicle Damage Detection API is running"}

@app.post("/predict", response_model=AnalysisResponse)
async def predict(file: UploadFile = File(...)):
    # Careful check for content_type (some clients might not send it)
    if file.content_type and not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        # Read image file
        image_data = await file.read()
        image = Image.open(io.BytesIO(image_data))
        
        # Run inference
        results = run_inference(image)
        
        # Process results
        detections = []
        result = results[0]  # We process one image at a time
        
        for box in result.boxes:
            # box.xyxy is a tensor, convert to list
            coords = box.xyxy[0].tolist() 
            cls_id = int(box.cls[0])
            conf = float(box.conf[0])
            class_name = result.names[cls_id]
            
            bbox = BoundingBox(x1=coords[0], y1=coords[1], x2=coords[2], y2=coords[3])
            
            
            # Calculate Box Area relative to Image Area
            box_width = coords[2] - coords[0]
            box_height = coords[3] - coords[1]
            box_area = box_width * box_height
            image_area = image.width * image.height
            area_ratio = box_area / image_area
            
            # Severity & Type Logic
            severity = "Low"
            damage_type = "Cosmetic"
            repair_cost = 150.0 # Base cost

            # Class-based baselines
            if class_name in ["scratch", "paint_chip"]:
                severity = "Low"
                damage_type = "Cosmetic"
                repair_cost = 300.0
            elif class_name in ["dent"]:
                severity = "Medium"
                damage_type = "Cosmetic"
                repair_cost = 450.0
            elif class_name in ["crack"]:
                severity = "Medium"
                damage_type = "Functional"
                repair_cost = 600.0
            elif class_name in ["broken_part", "broken_lamp"]:
                severity = "High"
                damage_type = "Functional"
                repair_cost = 850.0
            elif class_name in ["shattered_glass"]:
                severity = "Critical"
                damage_type = "Functional"
                repair_cost = 1000.0
            elif class_name in ["flat_tire"]:
                severity = "Medium"
                damage_type = "Functional"
                repair_cost = 200.0

            # Area-based severity adjustment (if area > 15%, upgrade severity)
            if area_ratio > 0.15:
                if severity == "Low": severity = "Medium"
                elif severity == "Medium": severity = "High"
                repair_cost *= 1.5 # Increase cost for large damage
            
            # Area-based adjustment (if area < 5%, downgrade severity - unless Critical)
            if area_ratio < 0.05 and severity != "Critical":
                 # Keep class baseline but maybe reduce cost
                 repair_cost *= 0.8

            detections.append(DetectionResult(
                class_name=class_name,
                class_id=cls_id,
                confidence=conf,
                bbox=bbox,
                severity=severity,
                damage_type=damage_type,
                repair_cost=repair_cost,
                area_ratio=area_ratio
            ))
            
        return AnalysisResponse(
            filename=file.filename,
            detections=detections,
            total_detections=len(detections)
        )

    except Exception as e:
        print(f"Error processing image: {e}")
        raise HTTPException(status_code=500, detail=str(e))

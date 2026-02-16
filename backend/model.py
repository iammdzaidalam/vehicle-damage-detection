from ultralytics import YOLO
from pathlib import Path

# Singleton-like behavior for loading the model
_model = None

def get_model():
    """Returns the loaded YOLO model instance."""
    global _model
    if _model is None:
        model_path = Path(__file__).parent / "models" / "trained.pt"
        if not model_path.exists():
            # Fallback to current directory (backend/)
            model_path = Path(__file__).parent / "trained.pt"

        if not model_path.exists():
            # Fallback to project root
            model_path = Path(__file__).parent.parent / "trained.pt"
            
        if not model_path.exists():
            raise FileNotFoundError(f"Model file not found at {model_path}")
        print(f"Loading model from {model_path}...")
        _model = YOLO(str(model_path))
    return _model

def run_inference(image, conf_threshold=0.25):
    """
    Runs YOLO inference on the provided image source.
    Args:
        image: Can be a file path, PIL Image, or numpy array.
        conf_threshold (float): Confidence threshold for detections.
    Returns:
        List of detection results.
    """
    model = get_model()
    # Run inference
    results = model(image, conf=conf_threshold)
    return results

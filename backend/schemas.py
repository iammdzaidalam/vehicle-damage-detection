from pydantic import BaseModel
from typing import List, Optional

class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float

class DetectionResult(BaseModel):
    class_name: str
    class_id: int
    confidence: float
    bbox: BoundingBox
    severity: str
    damage_type: str
    repair_cost: float
    area_ratio: float

class AnalysisResponse(BaseModel):
    filename: str
    detections: List[DetectionResult]
    total_detections: int

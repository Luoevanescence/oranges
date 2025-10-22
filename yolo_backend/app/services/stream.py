import cv2, numpy as np, base64
from io import BytesIO
from PIL import Image
from app.models.yolo import model

def decode_frame(b64_raw: str) -> np.ndarray:
    """
    前端 canvas.toBlob() -> FormData 上传，这里直接收到 base64
    """
    img_bytes = base64.b64decode(b64_raw.split(",")[1])
    img = Image.open(BytesIO(img_bytes))
    return cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)

def predict_one_frame(frame: np.ndarray):
    result = model(frame)[0]
    boxes = [
        {
            "class_name": model.names[int(box.cls)],
            "confidence": round(float(box.conf), 4),
            "bbox": box.xyxy.tolist(),
        }
        for box in result.boxes
    ]
    return boxes
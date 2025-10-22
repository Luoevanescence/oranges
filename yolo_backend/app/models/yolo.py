from ultralytics import YOLO
from ..core.config import settings
from pathlib import Path  # 导入Path处理路径

def build_model():
    # 1. 打印配置中的路径和当前工作目录（调试用）
    print(f"配置中的model_dir: {settings.model_dir}")
    print(f"当前工作目录: {Path.cwd()}")  # 查看代码运行时的基准目录
    # 确保模型路径是Path对象（如果配置中是字符串，这里转换）
    model_path = Path(settings.model_dir)
    if not model_path.exists():
        raise FileNotFoundError(f"模型不存在：{model_path}")
    # 加载模型（YOLO支持Path或字符串路径）
    model = YOLO(model_path)
    # 设置置信度和IOU阈值
    model.conf = settings.model_conf
    model.iou = settings.model_iou
    return model

model = build_model()
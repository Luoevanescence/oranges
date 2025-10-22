from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from mimetypes import add_type                
from .core.config import settings
from .api import routes

def create_app() -> FastAPI:
    # 1️⃣ 注册 mp4 类型（解决浏览器无法分段缓冲）
    add_type("video/mp4", ".mp4")

    app = FastAPI(title="YOLOv8n 后端 API", version="1.0.0")

    # 2️⃣ CORS 允许 Range 头
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*", "Range"],            
    )

    # 路由
    app.include_router(routes.router)

    # 静态文件
    app.mount("/static", StaticFiles(directory=settings.static_dir), name="static")
    return app
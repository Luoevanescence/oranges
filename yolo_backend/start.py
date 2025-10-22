import uvicorn
from app.main import create_app

app = create_app()

if __name__ == "__main__":
    from app.core.config import settings
    uvicorn.run(
        "start:app",
        host=settings.host,
        port=settings.port,
        reload=settings.reload,
    )
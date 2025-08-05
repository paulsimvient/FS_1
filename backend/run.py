#!/usr/bin/env python3
"""
Digital Testbed API Runner
"""
import uvicorn
from backend.config import Settings

settings = Settings()

if __name__ == "__main__":
    uvicorn.run(
        "backend.main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=True,
        log_level=settings.LOG_LEVEL.lower()
    ) 
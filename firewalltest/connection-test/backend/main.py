from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import logging
import json
import os
from fastapi.responses import JSONResponse

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)

# Directory containing JSONL files
JSONL_DIR = r"C:\Users\pauls\Documents\Omniverse Projects\WebTests\public\testJSON"

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    logging.info(f"WebSocket connected: {websocket.client}")
    try:
        while True:
            try:
                data = await asyncio.wait_for(websocket.receive_text(), timeout=5)
                await websocket.send_text(f"Echo: {data}")
                logging.info(f"Received and echoed: {data}")
            except asyncio.TimeoutError:
                await websocket.send_text("heartbeat")
    except WebSocketDisconnect:
        logging.info(f"WebSocket disconnected: {websocket.client}")

@app.get("/api/telemetry/chunk")
async def get_jsonl_chunk(
    filename: str = Query(..., description="Name of the JSONL file"),
    offset: int = Query(0, description="Line offset to start reading from"),
    limit: int = Query(100, description="Number of lines to read")
):
    file_path = os.path.join(JSONL_DIR, filename)
    if not os.path.isfile(file_path):
        return JSONResponse(status_code=404, content={"error": "File not found"})
    chunk = []
    with open(file_path, "r", encoding="utf-8") as f:
        for i, line in enumerate(f):
            if i < offset:
                continue
            if i >= offset + limit:
                break
            line = line.strip()
            if line:
                try:
                    chunk.append(json.loads(line))
                except Exception as e:
                    chunk.append({"error": f"Invalid JSON at line {i+1}", "line": line})
    return chunk

@app.get("/api/telemetry/list-files")
async def list_jsonl_files():
    try:
        files = [f for f in os.listdir(JSONL_DIR) if f.endswith('.jsonl')]
        return {"files": files}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)}) 
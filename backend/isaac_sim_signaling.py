import asyncio
import json
import logging
from typing import Dict, Set, Optional
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class IsaacSimSignalingServer:
    def __init__(self):
        self.app = FastAPI(title="Isaac Sim RTC Signaling Server")
        self.active_connections: Set[WebSocket] = set()
        self.isaac_sim_connection: Optional[WebSocket] = None
        self.frontend_connections: Set[WebSocket] = set()
        
        # Add CORS middleware
        self.app.add_middleware(
            CORSMiddleware,
            allow_origins=["*"],
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )
        
        self.setup_routes()
    
    def setup_routes(self):
        @self.app.get("/health")
        async def health_check():
            return {
                "status": "healthy",
                "isaac_sim_connected": self.isaac_sim_connection is not None,
                "frontend_clients": len(self.frontend_connections),
                "total_connections": len(self.active_connections)
            }
        
        @self.app.websocket("/ws")
        async def websocket_endpoint(websocket: WebSocket):
            await websocket.accept()
            self.active_connections.add(websocket)
            
            try:
                # Wait for client identification
                data = await websocket.receive_text()
                message = json.loads(data)
                
                if message.get("type") == "identify":
                    client_type = message.get("client_type")
                    
                    if client_type == "isaac_sim":
                        # Isaac Sim connection
                        if self.isaac_sim_connection:
                            await websocket.send_text(json.dumps({
                                "type": "error",
                                "message": "Isaac Sim already connected"
                            }))
                            return
                        
                        self.isaac_sim_connection = websocket
                        logger.info("Isaac Sim connected")
                        
                        # Notify frontend clients
                        await self.broadcast_to_frontend({
                            "type": "isaac_sim_status",
                            "status": "connected"
                        })
                        
                    elif client_type == "frontend":
                        # Frontend connection
                        self.frontend_connections.add(websocket)
                        logger.info("Frontend client connected")
                        
                        # Send current Isaac Sim status
                        await websocket.send_text(json.dumps({
                            "type": "isaac_sim_status",
                            "status": "connected" if self.isaac_sim_connection else "disconnected"
                        }))
                    
                    # Handle signaling messages
                    while True:
                        try:
                            data = await websocket.receive_text()
                            message = json.loads(data)
                            
                            if message.get("type") == "offer":
                                # Forward offer from frontend to Isaac Sim
                                if self.isaac_sim_connection:
                                    await self.isaac_sim_connection.send_text(data)
                                else:
                                    await websocket.send_text(json.dumps({
                                        "type": "error",
                                        "message": "Isaac Sim not connected"
                                    }))
                            
                            elif message.get("type") == "answer":
                                # Forward answer from Isaac Sim to frontend
                                await self.broadcast_to_frontend(message)
                            
                            elif message.get("type") == "ice_candidate":
                                # Forward ICE candidates
                                if client_type == "frontend" and self.isaac_sim_connection:
                                    await self.isaac_sim_connection.send_text(data)
                                elif client_type == "isaac_sim":
                                    await self.broadcast_to_frontend(message)
                            
                            elif message.get("type") == "ping":
                                # Keep-alive ping
                                await websocket.send_text(json.dumps({"type": "pong"}))
                            
                        except WebSocketDisconnect:
                            break
                            
            except WebSocketDisconnect:
                pass
            finally:
                # Cleanup
                self.active_connections.discard(websocket)
                
                if websocket == self.isaac_sim_connection:
                    self.isaac_sim_connection = None
                    logger.info("Isaac Sim disconnected")
                    await self.broadcast_to_frontend({
                        "type": "isaac_sim_status",
                        "status": "disconnected"
                    })
                
                if websocket in self.frontend_connections:
                    self.frontend_connections.discard(websocket)
                    logger.info("Frontend client disconnected")
    
    async def broadcast_to_frontend(self, message: dict):
        """Broadcast message to all frontend connections"""
        disconnected = []
        for websocket in self.frontend_connections:
            try:
                await websocket.send_text(json.dumps(message))
            except Exception as e:
                logger.error(f"Error sending to frontend: {e}")
                disconnected.append(websocket)
        
        # Remove disconnected websockets
        for websocket in disconnected:
            self.frontend_connections.discard(websocket)

# Create and run the server
if __name__ == "__main__":
    server = IsaacSimSignalingServer()
    uvicorn.run(
        server.app,
        host="0.0.0.0",
        port=3009,
        log_level="info"
    ) 
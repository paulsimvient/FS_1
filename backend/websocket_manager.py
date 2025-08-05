import json
import logging
from typing import Dict, List, Set
from fastapi import WebSocket

logger = logging.getLogger(__name__)

class WebSocketManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.project_subscriptions: Dict[str, Set[WebSocket]] = {}
        self.telemetry_subscriptions: Dict[str, Set[WebSocket]] = {}
        self.data_monitor_subscriptions: Set[WebSocket] = set()
    
    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"WebSocket connected. Total connections: {len(self.active_connections)}")
    
    async def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        
        # Remove from all project subscriptions
        for project_id, connections in self.project_subscriptions.items():
            if websocket in connections:
                connections.remove(websocket)
        
        # Remove from telemetry subscriptions
        for sensor_id, connections in self.telemetry_subscriptions.items():
            if websocket in connections:
                connections.remove(websocket)
        
        # Remove from data monitor subscriptions
        if websocket in self.data_monitor_subscriptions:
            self.data_monitor_subscriptions.remove(websocket)
        
        logger.info(f"WebSocket disconnected. Total connections: {len(self.active_connections)}")
    
    async def subscribe_to_project(self, websocket: WebSocket, project_id: str):
        if project_id not in self.project_subscriptions:
            self.project_subscriptions[project_id] = set()
        
        self.project_subscriptions[project_id].add(websocket)
        logger.info(f"WebSocket subscribed to project {project_id}")
    
    async def subscribe_to_telemetry(self, websocket: WebSocket, sensor_id: str):
        """Subscribe to telemetry data for a specific sensor"""
        if sensor_id not in self.telemetry_subscriptions:
            self.telemetry_subscriptions[sensor_id] = set()
        
        self.telemetry_subscriptions[sensor_id].add(websocket)
        logger.info(f"WebSocket subscribed to telemetry for sensor {sensor_id}")
    
    async def unsubscribe_from_telemetry(self, websocket: WebSocket, sensor_id: str):
        """Unsubscribe from telemetry data for a specific sensor"""
        if sensor_id in self.telemetry_subscriptions and websocket in self.telemetry_subscriptions[sensor_id]:
            self.telemetry_subscriptions[sensor_id].remove(websocket)
            logger.info(f"WebSocket unsubscribed from telemetry for sensor {sensor_id}")
    
    async def subscribe_to_data_monitor(self, websocket: WebSocket):
        """Subscribe to data monitor updates"""
        self.data_monitor_subscriptions.add(websocket)
        logger.info("WebSocket subscribed to data monitor updates")
    
    async def unsubscribe_from_data_monitor(self, websocket: WebSocket):
        """Unsubscribe from data monitor updates"""
        if websocket in self.data_monitor_subscriptions:
            self.data_monitor_subscriptions.remove(websocket)
            logger.info("WebSocket unsubscribed from data monitor updates")
    
    async def broadcast_stage_update(self, stage_id: str, status: str, progress: float = 0.0):
        message = {
            "type": "stage_update",
            "stage_id": stage_id,
            "status": status,
            "progress": progress
        }
        
        await self._broadcast_to_project(message, stage_id.split('-')[0])  # Extract project_id from stage_id
    
    async def broadcast_requirement_update(self, requirement_id: str, status: str):
        message = {
            "type": "requirement_update",
            "requirement_id": requirement_id,
            "status": status
        }
        
        await self._broadcast_to_project(message, requirement_id.split('-')[0])  # Extract project_id from requirement_id
    
    async def broadcast_telemetry_data(self, sensor_id: str, data: dict):
        """Broadcast telemetry data to subscribed clients"""
        message = {
            "type": "telemetry_data",
            "sensor_id": sensor_id,
            "data": data
        }
        
        await self._broadcast_to_telemetry_subscribers(message, sensor_id)
    
    async def broadcast_data_monitor_update(self, update: dict):
        """Broadcast data monitor updates to subscribed clients"""
        message = {
            "type": "data_monitor_update",
            "data": update
        }
        
        await self._broadcast_to_data_monitor_subscribers(message)
    
    async def _broadcast_to_project(self, message: dict, project_id: str):
        if project_id in self.project_subscriptions:
            disconnected = []
            for websocket in self.project_subscriptions[project_id]:
                try:
                    await websocket.send_text(json.dumps(message))
                except Exception as e:
                    logger.error(f"Error sending message to WebSocket: {e}")
                    disconnected.append(websocket)
            
            # Remove disconnected websockets
            for websocket in disconnected:
                await self.disconnect(websocket)
    
    async def _broadcast_to_telemetry_subscribers(self, message: dict, sensor_id: str):
        """Broadcast to telemetry subscribers for a specific sensor"""
        if sensor_id in self.telemetry_subscriptions:
            disconnected = []
            for websocket in self.telemetry_subscriptions[sensor_id]:
                try:
                    await websocket.send_text(json.dumps(message))
                except Exception as e:
                    logger.error(f"Error sending telemetry message to WebSocket: {e}")
                    disconnected.append(websocket)
            
            # Remove disconnected websockets
            for websocket in disconnected:
                await self.disconnect(websocket)
    
    async def _broadcast_to_data_monitor_subscribers(self, message: dict):
        """Broadcast to data monitor subscribers"""
        disconnected = []
        for websocket in self.data_monitor_subscriptions:
            try:
                await websocket.send_text(json.dumps(message))
            except Exception as e:
                logger.error(f"Error sending data monitor message to WebSocket: {e}")
                disconnected.append(websocket)
        
        # Remove disconnected websockets
        for websocket in disconnected:
            await self.disconnect(websocket)
    
    def get_subscription_stats(self) -> dict:
        """Get statistics about current subscriptions"""
        return {
            "total_connections": len(self.active_connections),
            "project_subscriptions": {pid: len(conns) for pid, conns in self.project_subscriptions.items()},
            "telemetry_subscriptions": {sid: len(conns) for sid, conns in self.telemetry_subscriptions.items()},
            "data_monitor_subscriptions": len(self.data_monitor_subscriptions)
        } 
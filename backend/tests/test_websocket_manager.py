import pytest
import json
import asyncio
from unittest.mock import AsyncMock, MagicMock
from backend.websocket_manager import WebSocketManager


class TestWebSocketManager:
    @pytest.fixture
    async def manager(self):
        """Create a WebSocket manager instance"""
        return WebSocketManager()
    
    @pytest.fixture
    def mock_websocket(self):
        """Create a mock WebSocket"""
        websocket = AsyncMock()
        websocket.send_text = AsyncMock()
        return websocket
    
    @pytest.mark.asyncio
    async def test_connect(self, manager, mock_websocket):
        """Test WebSocket connection"""
        await manager.connect(mock_websocket)
        
        assert len(manager.active_connections) == 1
        assert mock_websocket in manager.active_connections
        mock_websocket.accept.assert_called_once()
    
    @pytest.mark.asyncio
    async def test_disconnect(self, manager, mock_websocket):
        """Test WebSocket disconnection"""
        # First connect
        await manager.connect(mock_websocket)
        assert len(manager.active_connections) == 1
        
        # Then disconnect
        await manager.disconnect(mock_websocket)
        assert len(manager.active_connections) == 0
        assert mock_websocket not in manager.active_connections
    
    @pytest.mark.asyncio
    async def test_disconnect_not_connected(self, manager, mock_websocket):
        """Test disconnecting a WebSocket that was never connected"""
        await manager.disconnect(mock_websocket)
        assert len(manager.active_connections) == 0
    
    @pytest.mark.asyncio
    async def test_subscribe_to_project(self, manager, mock_websocket):
        """Test subscribing to a project"""
        project_id = "test-project"
        
        await manager.subscribe_to_project(mock_websocket, project_id)
        
        assert project_id in manager.project_subscriptions
        assert mock_websocket in manager.project_subscriptions[project_id]
    
    @pytest.mark.asyncio
    async def test_subscribe_to_multiple_projects(self, manager, mock_websocket):
        """Test subscribing to multiple projects"""
        project1 = "project-1"
        project2 = "project-2"
        
        await manager.subscribe_to_project(mock_websocket, project1)
        await manager.subscribe_to_project(mock_websocket, project2)
        
        assert project1 in manager.project_subscriptions
        assert project2 in manager.project_subscriptions
        assert mock_websocket in manager.project_subscriptions[project1]
        assert mock_websocket in manager.project_subscriptions[project2]
    
    @pytest.mark.asyncio
    async def test_broadcast_stage_update(self, manager, mock_websocket):
        """Test broadcasting stage updates"""
        project_id = "test-project"
        stage_id = f"{project_id}-stage-1"
        
        # Subscribe to project
        await manager.subscribe_to_project(mock_websocket, project_id)
        
        # Broadcast stage update
        await manager.broadcast_stage_update(stage_id, "completed", 100.0)
        
        # Check that message was sent
        mock_websocket.send_text.assert_called_once()
        
        # Verify message content
        call_args = mock_websocket.send_text.call_args[0][0]
        message = json.loads(call_args)
        
        assert message["type"] == "stage_update"
        assert message["stage_id"] == stage_id
        assert message["status"] == "completed"
        assert message["progress"] == 100.0
    
    @pytest.mark.asyncio
    async def test_broadcast_requirement_update(self, manager, mock_websocket):
        """Test broadcasting requirement updates"""
        project_id = "test-project"
        requirement_id = f"{project_id}-req-1"
        
        # Subscribe to project
        await manager.subscribe_to_project(mock_websocket, project_id)
        
        # Broadcast requirement update
        await manager.broadcast_requirement_update(requirement_id, "approved")
        
        # Check that message was sent
        mock_websocket.send_text.assert_called_once()
        
        # Verify message content
        call_args = mock_websocket.send_text.call_args[0][0]
        message = json.loads(call_args)
        
        assert message["type"] == "requirement_update"
        assert message["requirement_id"] == requirement_id
        assert message["status"] == "approved"
    
    @pytest.mark.asyncio
    async def test_broadcast_to_project_no_subscribers(self, manager):
        """Test broadcasting to a project with no subscribers"""
        project_id = "empty-project"
        
        # Broadcast without any subscribers
        await manager.broadcast_stage_update(f"{project_id}-stage-1", "completed")
        
        # Should not raise any exceptions
        assert True
    
    @pytest.mark.asyncio
    async def test_broadcast_to_project_with_disconnected_websocket(self, manager):
        """Test broadcasting when a WebSocket is disconnected"""
        project_id = "test-project"
        mock_websocket = AsyncMock()
        mock_websocket.send_text.side_effect = Exception("Connection lost")
        
        # Subscribe to project
        await manager.subscribe_to_project(mock_websocket, project_id)
        
        # Broadcast - should handle the exception and remove the websocket
        await manager.broadcast_stage_update(f"{project_id}-stage-1", "completed")
        
        # WebSocket should be removed from subscriptions
        assert project_id not in manager.project_subscriptions or mock_websocket not in manager.project_subscriptions[project_id]
    
    @pytest.mark.asyncio
    async def test_multiple_websockets_same_project(self, manager):
        """Test broadcasting to multiple WebSockets in the same project"""
        project_id = "test-project"
        websocket1 = AsyncMock()
        websocket2 = AsyncMock()
        
        # Subscribe both WebSockets to the same project
        await manager.subscribe_to_project(websocket1, project_id)
        await manager.subscribe_to_project(websocket2, project_id)
        
        # Broadcast stage update
        await manager.broadcast_stage_update(f"{project_id}-stage-1", "completed")
        
        # Both WebSockets should receive the message
        websocket1.send_text.assert_called_once()
        websocket2.send_text.assert_called_once()
        
        # Verify both received the same message
        message1 = json.loads(websocket1.send_text.call_args[0][0])
        message2 = json.loads(websocket2.send_text.call_args[0][0])
        
        assert message1 == message2
        assert message1["type"] == "stage_update"
    
    @pytest.mark.asyncio
    async def test_disconnect_removes_from_all_subscriptions(self, manager, mock_websocket):
        """Test that disconnecting removes WebSocket from all project subscriptions"""
        project1 = "project-1"
        project2 = "project-2"
        
        # Subscribe to multiple projects
        await manager.subscribe_to_project(mock_websocket, project1)
        await manager.subscribe_to_project(mock_websocket, project2)
        
        # Verify subscriptions
        assert mock_websocket in manager.project_subscriptions[project1]
        assert mock_websocket in manager.project_subscriptions[project2]
        
        # Disconnect
        await manager.disconnect(mock_websocket)
        
        # Verify removed from all subscriptions
        assert mock_websocket not in manager.project_subscriptions[project1]
        assert mock_websocket not in manager.project_subscriptions[project2]
    
    @pytest.mark.asyncio
    async def test_stage_id_project_extraction(self, manager, mock_websocket):
        """Test that project ID is correctly extracted from stage ID"""
        project_id = "test-project"
        stage_id = f"{project_id}-stage-1"
        
        # Subscribe to project
        await manager.subscribe_to_project(mock_websocket, project_id)
        
        # Broadcast stage update
        await manager.broadcast_stage_update(stage_id, "completed")
        
        # Should receive the message
        mock_websocket.send_text.assert_called_once()
    
    @pytest.mark.asyncio
    async def test_requirement_id_project_extraction(self, manager, mock_websocket):
        """Test that project ID is correctly extracted from requirement ID"""
        project_id = "test-project"
        requirement_id = f"{project_id}-req-1"
        
        # Subscribe to project
        await manager.subscribe_to_project(mock_websocket, project_id)
        
        # Broadcast requirement update
        await manager.broadcast_requirement_update(requirement_id, "approved")
        
        # Should receive the message
        mock_websocket.send_text.assert_called_once()
    
    @pytest.mark.asyncio
    async def test_connection_count_tracking(self, manager):
        """Test that connection count is properly tracked"""
        websocket1 = AsyncMock()
        websocket2 = AsyncMock()
        
        # Connect first WebSocket
        await manager.connect(websocket1)
        assert len(manager.active_connections) == 1
        
        # Connect second WebSocket
        await manager.connect(websocket2)
        assert len(manager.active_connections) == 2
        
        # Disconnect first WebSocket
        await manager.disconnect(websocket1)
        assert len(manager.active_connections) == 1
        assert websocket2 in manager.active_connections
        
        # Disconnect second WebSocket
        await manager.disconnect(websocket2)
        assert len(manager.active_connections) == 0


class TestWebSocketManagerIntegration:
    """Integration tests for WebSocket manager"""
    
    @pytest.mark.asyncio
    async def test_full_workflow(self):
        """Test a complete workflow: connect, subscribe, broadcast, disconnect"""
        manager = WebSocketManager()
        websocket = AsyncMock()
        
        # 1. Connect
        await manager.connect(websocket)
        assert len(manager.active_connections) == 1
        
        # 2. Subscribe to project
        project_id = "test-project"
        await manager.subscribe_to_project(websocket, project_id)
        assert project_id in manager.project_subscriptions
        
        # 3. Broadcast updates
        await manager.broadcast_stage_update(f"{project_id}-stage-1", "completed")
        await manager.broadcast_requirement_update(f"{project_id}-req-1", "approved")
        
        # 4. Verify messages were sent
        assert websocket.send_text.call_count == 2
        
        # 5. Disconnect
        await manager.disconnect(websocket)
        assert len(manager.active_connections) == 0
        assert project_id not in manager.project_subscriptions or websocket not in manager.project_subscriptions[project_id]
    
    @pytest.mark.asyncio
    async def test_concurrent_connections(self):
        """Test handling multiple concurrent connections"""
        manager = WebSocketManager()
        websockets = [AsyncMock() for _ in range(5)]
        
        # Connect all WebSockets
        for ws in websockets:
            await manager.connect(ws)
        
        assert len(manager.active_connections) == 5
        
        # Subscribe all to the same project
        project_id = "concurrent-project"
        for ws in websockets:
            await manager.subscribe_to_project(ws, project_id)
        
        # Broadcast update
        await manager.broadcast_stage_update(f"{project_id}-stage-1", "completed")
        
        # All should receive the message
        for ws in websockets:
            ws.send_text.assert_called_once()
        
        # Disconnect all
        for ws in websockets:
            await manager.disconnect(ws)
        
        assert len(manager.active_connections) == 0 
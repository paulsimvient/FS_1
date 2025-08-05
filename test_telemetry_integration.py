#!/usr/bin/env python3
"""
Test script for telemetry integration
This script tests the telemetry file watcher and WebSocket streaming
"""

import asyncio
import json
import time
import websockets
import requests
from datetime import datetime

# Configuration
BACKEND_URL = "http://localhost:8080"
WEBSOCKET_URL = "ws://localhost:8080/ws"

async def test_telemetry_endpoints():
    """Test the telemetry API endpoints"""
    print("🔍 Testing Telemetry API Endpoints...")
    
    try:
        # Test available sensors endpoint
        response = requests.get(f"{BACKEND_URL}/api/telemetry/files/available-sensors")
        if response.status_code == 200:
            sensors = response.json()
            print(f"✅ Available sensors: {sensors['sensors']}")
        else:
            print(f"❌ Failed to get available sensors: {response.status_code}")
            return False
        
        # Test file stats endpoint
        response = requests.get(f"{BACKEND_URL}/api/telemetry/files/stats")
        if response.status_code == 200:
            stats = response.json()
            print(f"✅ File stats: {stats['total_files']} files, {stats['total_size_bytes']} bytes")
        else:
            print(f"❌ Failed to get file stats: {response.status_code}")
            return False
        
        # Test telemetry summary endpoint
        response = requests.get(f"{BACKEND_URL}/api/telemetry/summary")
        if response.status_code == 200:
            summary = response.json()
            print(f"✅ Telemetry summary: {summary}")
        else:
            print(f"❌ Failed to get telemetry summary: {response.status_code}")
            return False
            
        return True
        
    except Exception as e:
        print(f"❌ Error testing endpoints: {e}")
        return False

async def test_websocket_connection():
    """Test WebSocket connection and telemetry data streaming"""
    print("\n🔌 Testing WebSocket Connection...")
    
    try:
        # Connect to WebSocket
        async with websockets.connect(WEBSOCKET_URL) as websocket:
            print("✅ WebSocket connected successfully")
            
            # Subscribe to telemetry data
            subscribe_message = {
                "type": "subscribe_telemetry",
                "sensor_id": "gps"  # Test with GPS sensor
            }
            await websocket.send(json.dumps(subscribe_message))
            print("✅ Subscribed to GPS telemetry data")
            
            # Listen for messages for 10 seconds
            start_time = time.time()
            message_count = 0
            
            while time.time() - start_time < 10:
                try:
                    message = await asyncio.wait_for(websocket.recv(), timeout=1.0)
                    data = json.loads(message)
                    
                    if data.get("type") == "telemetry_data":
                        message_count += 1
                        telemetry_data = data.get("data", {})
                        print(f"📡 Received telemetry data #{message_count}: {telemetry_data.get('sensor_id')} - {telemetry_data.get('timestamp')}")
                        
                        if message_count >= 5:  # We got enough data
                            break
                            
                except asyncio.TimeoutError:
                    continue
                except Exception as e:
                    print(f"❌ Error receiving message: {e}")
                    break
            
            print(f"✅ Received {message_count} telemetry messages")
            return message_count > 0
            
    except Exception as e:
        print(f"❌ WebSocket connection failed: {e}")
        return False

async def test_file_watcher():
    """Test the file watcher functionality"""
    print("\n📁 Testing File Watcher...")
    
    try:
        # Start file watching
        response = requests.post(f"{BACKEND_URL}/api/telemetry/files/start-watching")
        if response.status_code == 200:
            print("✅ File watcher started successfully")
        else:
            print(f"❌ Failed to start file watcher: {response.status_code}")
            return False
        
        # Wait a moment for the watcher to initialize
        await asyncio.sleep(2)
        
        # Check if we can get file stats
        response = requests.get(f"{BACKEND_URL}/api/telemetry/files/stats")
        if response.status_code == 200:
            stats = response.json()
            print(f"✅ File watcher is monitoring {stats['total_files']} files")
            return True
        else:
            print(f"❌ Failed to get file stats: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing file watcher: {e}")
        return False

async def main():
    """Main test function"""
    print("🚀 Starting Telemetry Integration Tests")
    print("=" * 50)
    
    # Test 1: API Endpoints
    endpoints_ok = await test_telemetry_endpoints()
    
    # Test 2: File Watcher
    watcher_ok = await test_file_watcher()
    
    # Test 3: WebSocket Streaming
    websocket_ok = await test_websocket_connection()
    
    # Summary
    print("\n" + "=" * 50)
    print("📊 Test Results Summary:")
    print(f"API Endpoints: {'✅ PASS' if endpoints_ok else '❌ FAIL'}")
    print(f"File Watcher: {'✅ PASS' if watcher_ok else '❌ FAIL'}")
    print(f"WebSocket Streaming: {'✅ PASS' if websocket_ok else '❌ FAIL'}")
    
    if all([endpoints_ok, watcher_ok, websocket_ok]):
        print("\n🎉 All tests passed! Telemetry integration is working correctly.")
        print("\n📝 Next steps:")
        print("1. Open your browser and navigate to http://localhost:3001/telemetry-stream")
        print("2. You should see real-time telemetry data streaming from your JSONL files")
        print("3. The data will update automatically as new data is written to the files")
    else:
        print("\n⚠️  Some tests failed. Please check the backend logs and ensure:")
        print("1. The backend is running on http://localhost:8080")
        print("2. The telemetry directory contains JSONL files")
        print("3. The WebSocket connection is working")

if __name__ == "__main__":
    asyncio.run(main()) 
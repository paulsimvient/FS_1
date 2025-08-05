#!/usr/bin/env python3
"""
Test script to verify all integrations are working correctly.
Run this after starting the backend server.
"""

import asyncio
import aiohttp
import json
from datetime import datetime

BASE_URL = "http://localhost:8080"

async def test_health_check():
    """Test the health check endpoint"""
    print("🔍 Testing Health Check...")
    async with aiohttp.ClientSession() as session:
        async with session.get(f"{BASE_URL}/api/health") as response:
            if response.status == 200:
                data = await response.json()
                print("✅ Health Check: PASSED")
                print(f"   Status: {data.get('status', 'unknown')}")
                print(f"   Services: {list(data.get('services', {}).keys())}")
                return True
            else:
                print(f"❌ Health Check: FAILED (Status: {response.status})")
                return False

async def test_isaac_sim_integration():
    """Test Isaac Sim integration"""
    print("\n🤖 Testing Isaac Sim Integration...")
    async with aiohttp.ClientSession() as session:
        # Test status
        async with session.get(f"{BASE_URL}/api/isaac-sim/status") as response:
            if response.status == 200:
                data = await response.json()
                print("✅ Isaac Sim Status: PASSED")
                print(f"   Status: {data.get('status', 'unknown')}")
                print(f"   Current USD: {data.get('current_usd_file', 'none')}")
            else:
                print(f"❌ Isaac Sim Status: FAILED (Status: {response.status})")
        
        # Test USD files
        async with session.get(f"{BASE_URL}/api/isaac-sim/usd-files") as response:
            if response.status == 200:
                data = await response.json()
                usd_files = data.get('usd_files', [])
                print(f"✅ USD Files: PASSED ({len(usd_files)} files found)")
                for usd_file in usd_files[:3]:  # Show first 3
                    print(f"   - {usd_file.get('name', 'unknown')}")
            else:
                print(f"❌ USD Files: FAILED (Status: {response.status})")

async def test_telemetry_integration():
    """Test telemetry integration"""
    print("\n📡 Testing Telemetry Integration...")
    async with aiohttp.ClientSession() as session:
        # Test sensors
        async with session.get(f"{BASE_URL}/api/telemetry/sensors") as response:
            if response.status == 200:
                data = await response.json()
                sensors = data.get('sensors', {})
                print(f"✅ Telemetry Sensors: PASSED ({len(sensors)} sensors)")
                for sensor_id, sensor_data in sensors.items():
                    status = "🟢" if sensor_data.get('enabled') else "🔴"
                    print(f"   {status} {sensor_id}: {sensor_data.get('data_type', 'unknown')}")
            else:
                print(f"❌ Telemetry Sensors: FAILED (Status: {response.status})")
        
        # Test sensor data
        async with session.get(f"{BASE_URL}/api/telemetry/sensors/lidar_front/data?limit=5") as response:
            if response.status == 200:
                data = await response.json()
                sensor_data = data.get('data', [])
                print(f"✅ Sensor Data: PASSED ({len(sensor_data)} data points)")
            else:
                print(f"❌ Sensor Data: FAILED (Status: {response.status})")

async def test_cameo_integration():
    """Test Cameo integration"""
    print("\n🏗️ Testing Cameo Integration...")
    async with aiohttp.ClientSession() as session:
        # Test models
        async with session.get(f"{BASE_URL}/api/cameo/models") as response:
            if response.status == 200:
                data = await response.json()
                models = data.get('models', [])
                print(f"✅ Cameo Models: PASSED ({len(models)} models)")
                for model in models[:3]:  # Show first 3
                    print(f"   - {model.get('name', 'unknown')} (v{model.get('version', 'unknown')})")
            else:
                print(f"❌ Cameo Models: FAILED (Status: {response.status})")

async def test_mbse_endpoints():
    """Test MBSE endpoints"""
    print("\n📋 Testing MBSE Endpoints...")
    async with aiohttp.ClientSession() as session:
        # Test projects
        async with session.get(f"{BASE_URL}/api/projects") as response:
            if response.status == 200:
                projects = await response.json()
                print(f"✅ Projects: PASSED ({len(projects)} projects)")
                for project in projects:
                    print(f"   - {project.get('name', 'unknown')} ({project.get('status', 'unknown')})")
            else:
                print(f"❌ Projects: FAILED (Status: {response.status})")
        
        # Test test cases
        async with session.get(f"{BASE_URL}/api/projects/xm30-project/test-cases") as response:
            if response.status == 200:
                test_cases = await response.json()
                print(f"✅ Test Cases: PASSED ({len(test_cases)} test cases)")
                for test_case in test_cases[:3]:  # Show first 3
                    print(f"   - {test_case.get('name', 'unknown')} ({test_case.get('status', 'unknown')})")
            else:
                print(f"❌ Test Cases: FAILED (Status: {response.status})")

async def test_websocket_connection():
    """Test WebSocket connection"""
    print("\n🔌 Testing WebSocket Connection...")
    try:
        async with aiohttp.ClientSession() as session:
            async with session.ws_connect(f"{BASE_URL.replace('http', 'ws')}/ws") as ws:
                # Send a test message
                await ws.send_str(json.dumps({
                    "type": "subscribe_project",
                    "project_id": "xm30-project"
                }))
                
                # Wait for response
                try:
                    async with asyncio.timeout(5):
                        msg = await ws.receive()
                        if msg.type == aiohttp.WSMsgType.TEXT:
                            print("✅ WebSocket: PASSED")
                        else:
                            print("❌ WebSocket: FAILED (Unexpected message type)")
                except asyncio.TimeoutError:
                    print("⚠️ WebSocket: TIMEOUT (No response received)")
                    
    except Exception as e:
        print(f"❌ WebSocket: FAILED ({str(e)})")

async def main():
    """Run all tests"""
    print("🚀 Digital Testbed Integration Test Suite")
    print("=" * 50)
    print(f"Testing against: {BASE_URL}")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("=" * 50)
    
    # Run all tests
    tests = [
        test_health_check,
        test_isaac_sim_integration,
        test_telemetry_integration,
        test_cameo_integration,
        test_mbse_endpoints,
        test_websocket_connection
    ]
    
    results = []
    for test in tests:
        try:
            result = await test()
            results.append(result)
        except Exception as e:
            print(f"❌ Test failed with exception: {e}")
            results.append(False)
    
    # Summary
    print("\n" + "=" * 50)
    print("📊 TEST SUMMARY")
    print("=" * 50)
    passed = sum(1 for r in results if r is not False)
    total = len(results)
    print(f"Tests Passed: {passed}/{total}")
    print(f"Success Rate: {(passed/total)*100:.1f}%")
    
    if passed == total:
        print("🎉 All tests passed! The Digital Testbed is ready for real-world integration.")
    else:
        print("⚠️ Some tests failed. Check the backend server and try again.")

if __name__ == "__main__":
    asyncio.run(main()) 
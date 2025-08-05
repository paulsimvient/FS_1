#!/usr/bin/env python3
"""
Simple test script for Digital Testbed
This script performs basic tests that don't require the full backend server.
"""

import os
import sys
import json
import requests
import asyncio
import websockets
from datetime import datetime

def test_file_structure():
    """Test that required files and directories exist"""
    print("🔍 Testing File Structure...")
    
    required_files = [
        "backend/main.py",
        "backend/requirements.txt",
        "test_integrations.py",
        "test_telemetry_integration.py",
        "start-backend.bat",
        "package.json"
    ]
    
    required_dirs = [
        "backend",
        "src",
        "telemetry",
        "public"
    ]
    
    all_good = True
    
    # Check files
    for file_path in required_files:
        if os.path.exists(file_path):
            print(f"✅ {file_path}")
        else:
            print(f"❌ {file_path} - MISSING")
            all_good = False
    
    # Check directories
    for dir_path in required_dirs:
        if os.path.isdir(dir_path):
            print(f"✅ {dir_path}/")
        else:
            print(f"❌ {dir_path}/ - MISSING")
            all_good = False
    
    return all_good

def test_python_environment():
    """Test Python environment and dependencies"""
    print("\n🐍 Testing Python Environment...")
    
    try:
        import fastapi
        print(f"✅ FastAPI {fastapi.__version__}")
    except ImportError:
        print("❌ FastAPI not installed")
        return False
    
    try:
        import uvicorn
        print(f"✅ Uvicorn {uvicorn.__version__}")
    except ImportError:
        print("❌ Uvicorn not installed")
        return False
    
    try:
        import websockets
        print("✅ Websockets installed")
    except ImportError:
        print("❌ Websockets not installed")
        return False
    
    try:
        import requests
        print(f"✅ Requests {requests.__version__}")
    except ImportError:
        print("❌ Requests not installed")
        return False
    
    try:
        import aiohttp
        print(f"✅ Aiohttp {aiohttp.__version__}")
    except ImportError:
        print("❌ Aiohttp not installed")
        return False
    
    return True

def test_telemetry_files():
    """Test that telemetry files exist and are readable"""
    print("\n📡 Testing Telemetry Files...")
    
    telemetry_dir = "telemetry"
    if not os.path.exists(telemetry_dir):
        print(f"❌ Telemetry directory not found: {telemetry_dir}")
        return False
    
    # Look for JSONL files
    jsonl_files = [f for f in os.listdir(telemetry_dir) if f.endswith('.jsonl')]
    
    if not jsonl_files:
        print("❌ No JSONL files found in telemetry directory")
        return False
    
    print(f"✅ Found {len(jsonl_files)} JSONL files:")
    for file in jsonl_files[:5]:  # Show first 5
        file_path = os.path.join(telemetry_dir, file)
        file_size = os.path.getsize(file_path)
        print(f"   - {file} ({file_size:,} bytes)")
    
    # Test reading a sample file
    try:
        sample_file = os.path.join(telemetry_dir, jsonl_files[0])
        with open(sample_file, 'r') as f:
            first_line = f.readline().strip()
            if first_line:
                data = json.loads(first_line)
                print(f"✅ Sample data readable: {list(data.keys())}")
                return True
            else:
                print("❌ Sample file is empty")
                return False
    except Exception as e:
        print(f"❌ Error reading sample file: {e}")
        return False

def test_backend_health():
    """Test if backend server is running and responding"""
    print("\n🏥 Testing Backend Health...")
    
    try:
        response = requests.get("http://localhost:8080/api/health", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print("✅ Backend server is running")
            print(f"   Status: {data.get('status', 'unknown')}")
            services = data.get('services', {})
            if services:
                print(f"   Services: {list(services.keys())}")
            return True
        else:
            print(f"❌ Backend responded with status {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ Backend server is not running")
        print("   Start it with: uvicorn backend.main:app --host 0.0.0.0 --port 8080")
        return False
    except requests.exceptions.Timeout:
        print("❌ Backend server timeout")
        return False
    except Exception as e:
        print(f"❌ Error connecting to backend: {e}")
        return False

async def test_websocket_connection():
    """Test WebSocket connection"""
    print("\n🔌 Testing WebSocket Connection...")
    
    try:
        async with websockets.connect("ws://localhost:8080/ws") as websocket:
            print("✅ WebSocket connected successfully")
            
            # Send a simple ping message
            await websocket.send(json.dumps({"type": "ping"}))
            
            # Wait for response
            try:
                response = await asyncio.wait_for(websocket.recv(), timeout=3)
                data = json.loads(response)
                print(f"✅ WebSocket response: {data.get('type', 'unknown')}")
                return True
            except asyncio.TimeoutError:
                print("⚠️ WebSocket timeout (no response)")
                return False
                
    except Exception as e:
        print(f"❌ WebSocket connection failed: {e}")
        return False

def test_frontend_files():
    """Test that frontend files exist"""
    print("\n🌐 Testing Frontend Files...")
    
    frontend_files = [
        "src/App.tsx",
        "src/main.tsx",
        "package.json",
        "vite.config.ts",
        "index.html"
    ]
    
    all_good = True
    for file_path in frontend_files:
        if os.path.exists(file_path):
            print(f"✅ {file_path}")
        else:
            print(f"❌ {file_path} - MISSING")
            all_good = False
    
    return all_good

def main():
    """Run all simple tests"""
    print("🚀 Digital Testbed Simple Test Suite")
    print("=" * 50)
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("=" * 50)
    
    # Run tests that don't require backend
    tests = [
        ("File Structure", test_file_structure),
        ("Python Environment", test_python_environment),
        ("Telemetry Files", test_telemetry_files),
        ("Frontend Files", test_frontend_files),
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {e}")
            results.append((test_name, False))
    
    # Run backend-dependent tests
    backend_tests = [
        ("Backend Health", test_backend_health),
    ]
    
    print("\n" + "=" * 50)
    print("🔧 Backend-Dependent Tests")
    print("=" * 50)
    
    for test_name, test_func in backend_tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {e}")
            results.append((test_name, False))
    
    # Run async tests
    async_tests = [
        ("WebSocket Connection", test_websocket_connection),
    ]
    
    print("\n" + "=" * 50)
    print("🔄 Async Tests")
    print("=" * 50)
    
    for test_name, test_func in async_tests:
        try:
            result = asyncio.run(test_func())
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {e}")
            results.append((test_name, False))
    
    # Summary
    print("\n" + "=" * 50)
    print("📊 TEST SUMMARY")
    print("=" * 50)
    
    passed = 0
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{test_name}: {status}")
        if result:
            passed += 1
    
    print(f"\nTests Passed: {passed}/{total}")
    print(f"Success Rate: {(passed/total)*100:.1f}%")
    
    if passed == total:
        print("\n🎉 All tests passed! The Digital Testbed is ready.")
    elif passed >= total - 2:  # Allow 2 failures (backend tests)
        print("\n✅ Core tests passed! Backend tests may need server to be running.")
        print("   To run backend tests: uvicorn backend.main:app --host 0.0.0.0 --port 8080")
    else:
        print("\n⚠️ Some core tests failed. Check the setup and try again.")
    
    print("\n📝 Next Steps:")
    print("1. If backend tests failed, start the server: uvicorn backend.main:app --host 0.0.0.0 --port 8080")
    print("2. Run full integration tests: python test_integrations.py")
    print("3. Run telemetry tests: python test_telemetry_integration.py")
    print("4. Start the frontend: npm run dev")

if __name__ == "__main__":
    main() 
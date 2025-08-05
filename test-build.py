#!/usr/bin/env python3
"""
Test script to verify the Digital Testbed backend build
"""

import sys
import os
from pathlib import Path

def test_imports():
    """Test that all required modules can be imported"""
    print("Testing imports...")
    
    try:
        # Test FastAPI imports
        from fastapi import FastAPI
        print("✓ FastAPI imported successfully")
        
        # Test SQLAlchemy imports
        from sqlalchemy import create_engine
        print("✓ SQLAlchemy imported successfully")
        
        # Test Pydantic imports
        from pydantic import BaseModel
        print("✓ Pydantic imported successfully")
        
        # Test backend imports
        sys.path.append(str(Path(__file__).parent / "backend"))
        
        from backend.models.database import get_db, create_tables
        print("✓ Backend database models imported successfully")
        
        from backend.models.mbse import Project, TestCase
        print("✓ Backend MBSE models imported successfully")
        
        from backend.services.mbse_service import DigitalTestbedService
        print("✓ Backend services imported successfully")
        
        return True
        
    except ImportError as e:
        print(f"✗ Import error: {e}")
        return False
    except Exception as e:
        print(f"✗ Unexpected error: {e}")
        return False

def test_database():
    """Test database connection and table creation"""
    print("\nTesting database...")
    
    try:
        from backend.models.database import create_tables, get_db
        
        # Create tables
        create_tables()
        print("✓ Database tables created successfully")
        
        # Test database connection
        db = next(get_db())
        print("✓ Database connection established")
        
        return True
        
    except Exception as e:
        print(f"✗ Database error: {e}")
        return False

def test_services():
    """Test service initialization"""
    print("\nTesting services...")
    
    try:
        from backend.services.mbse_service import DigitalTestbedService
        
        service = DigitalTestbedService()
        print("✓ MBSE service created successfully")
        
        return True
        
    except Exception as e:
        print(f"✗ Service error: {e}")
        return False

def main():
    """Run all tests"""
    print("Digital Testbed Backend Build Test")
    print("=" * 40)
    
    tests = [
        ("Imports", test_imports),
        ("Database", test_database),
        ("Services", test_services),
    ]
    
    passed = 0
    total = len(tests)
    
    for test_name, test_func in tests:
        print(f"\n{test_name}:")
        if test_func():
            passed += 1
        else:
            print(f"✗ {test_name} test failed")
    
    print("\n" + "=" * 40)
    print(f"Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! The backend is ready to run.")
        print("\nTo start the server:")
        print("1. Run: start-backend.bat")
        print("2. Or manually: cd backend && python main.py")
        print("3. Visit: http://localhost:8080/docs")
    else:
        print("❌ Some tests failed. Please check the errors above.")
        sys.exit(1)

if __name__ == "__main__":
    main() 
#!/bin/bash

echo "🚀 Starting MBSE Pipeline Development Environment"
echo "================================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python is not installed. Please install Python 3.9+ first."
    exit 1
fi

echo "✅ Prerequisites check passed"

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

echo "✅ Frontend dependencies installed"

# Install backend dependencies
echo "🐍 Installing backend dependencies..."
cd backend

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

if [ $? -ne 0 ]; then
    echo "❌ Failed to install backend dependencies"
    exit 1
fi

echo "✅ Backend dependencies installed"

# Start backend server in background
echo "🔧 Starting backend server..."
cd ..
python3 -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8080 &

# Wait a moment for backend to start
sleep 3

# Start frontend development server
echo "🎨 Starting frontend development server..."
npm run dev

echo ""
echo "🎉 MBSE Pipeline is starting up!"
echo "================================"
echo "Frontend: http://localhost:8080"
echo "Backend API: http://localhost:8080"
echo "API Docs: http://localhost:8080/docs"
echo ""
echo "Services are running in separate windows."
echo "Close the windows to stop the services."
echo "" 
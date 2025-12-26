#!/bin/bash

# InstaGrowth AI - Quick Start Script
# This script helps start all services

echo "🚀 Starting InstaGrowth AI..."

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB is not running. Please start MongoDB first."
    echo "   Or use: docker-compose up -d mongodb"
fi

# Check if Redis is running
if ! pgrep -x "redis-server" > /dev/null; then
    echo "⚠️  Redis is not running. Please start Redis first."
    echo "   Or use: docker-compose up -d redis"
fi

# Start services in background
echo "📦 Starting Backend..."
cd backend && npm install > /dev/null 2>&1 && npm run dev &
BACKEND_PID=$!

echo "🤖 Starting AI Engine..."
cd ../ai-engine && pip install -r requirements.txt > /dev/null 2>&1 && python main.py &
AI_PID=$!

echo "⏰ Starting Scheduler..."
cd ../scheduler && npm install > /dev/null 2>&1 && node index.js &
SCHEDULER_PID=$!

echo "🎨 Starting Dashboard..."
cd ../dashboard && npm install > /dev/null 2>&1 && npm run dev &
DASHBOARD_PID=$!

echo ""
echo "✅ All services started!"
echo ""
echo "📊 Dashboard: http://localhost:3000"
echo "🔌 Backend API: http://localhost:3001"
echo "🤖 AI Engine: http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for interrupt
trap "kill $BACKEND_PID $AI_PID $SCHEDULER_PID $DASHBOARD_PID; exit" INT
wait


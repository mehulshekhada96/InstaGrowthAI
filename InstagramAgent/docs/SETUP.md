# Setup Guide

## Prerequisites

- Node.js 18+ installed
- Python 3.9+ installed
- MongoDB installed and running
- Redis installed and running

## Installation Steps

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

### 2. AI Engine Setup

```bash
cd ai-engine
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your OpenAI API key
python main.py
```

### 3. Scheduler Setup

```bash
cd scheduler
npm install
node index.js
```

### 4. Dashboard Setup

```bash
cd dashboard
npm install
cp .env.example .env
npm run dev
```

## Environment Variables

### Backend (.env)
- `MONGODB_URI` - MongoDB connection string
- `REDIS_HOST` - Redis host (default: localhost)
- `REDIS_PORT` - Redis port (default: 6379)
- `JWT_SECRET` - Secret key for JWT tokens
- `AI_ENGINE_URL` - URL of AI engine service
- `MIN_DELAY_SECONDS` - Minimum delay between actions
- `MAX_DELAY_SECONDS` - Maximum delay between actions
- `ACTIONS_PER_HOUR` - Maximum actions per hour

### AI Engine (.env)
- `OPENAI_API_KEY` - OpenAI API key for content generation
- `PORT` - Port for AI engine (default: 5000)
- `BACKEND_URL` - Backend API URL

### Dashboard (.env)
- `NEXT_PUBLIC_API_URL` - Backend API URL

## Running the Application

1. Start MongoDB: `mongod`
2. Start Redis: `redis-server`
3. Start Backend: `cd backend && npm run dev`
4. Start AI Engine: `cd ai-engine && python main.py`
5. Start Scheduler: `cd scheduler && node index.js`
6. Start Dashboard: `cd dashboard && npm run dev`

Access the dashboard at `http://localhost:3000`

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod`
- Check connection string in `.env`

### Redis Connection Issues
- Ensure Redis is running: `redis-server`
- Check Redis host/port in `.env`

### AI Engine Issues
- Ensure OpenAI API key is set in `.env`
- Check Python version: `python --version`


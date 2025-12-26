# 🚀 InstaGrowth AI - Startup Commands

## All processes have been killed ✅

Use the commands below to start all services. **Open separate terminal windows/tabs for each service.**

---

## 📋 Prerequisites

### 1. Start MongoDB & Redis (if not running)

**Option A: Using Docker Compose (Recommended)**
```bash
cd /Users/mehulshekhada/InstagramAgent
docker-compose up -d
```

**Option B: Using Local Services**
```bash
# Start MongoDB (if installed locally)
mongod --fork --logpath /tmp/mongod.log

# Start Redis (if installed locally)
redis-server --daemonize yes
```

---

## 🎯 Start All Services

### Terminal 1: Backend API (Port 3001)
```bash
cd /Users/mehulshekhada/InstagramAgent/backend
npm install
npm run dev
```

### Terminal 2: Dashboard (Port 3003)
```bash
cd /Users/mehulshekhada/InstagramAgent/dashboard
npm install
npm run dev
```

### Terminal 3: AI Engine (Port 5000)
```bash
cd /Users/mehulshekhada/InstagramAgent/ai-engine
pip install -r requirements.txt
python main.py
```

### Terminal 4: Scheduler (Optional - runs in backend)
```bash
cd /Users/mehulshekhada/InstagramAgent/scheduler
npm install
node index.js
```

---

## 🌐 Service URLs

Once all services are running:

- **Dashboard**: http://localhost:3003
- **Backend API**: http://localhost:3001
- **AI Engine**: http://localhost:5000
- **MongoDB**: localhost:27017
- **Redis**: localhost:6379

---

## 🛑 Stop All Services

Press `Ctrl+C` in each terminal window, or run:

```bash
cd /Users/mehulshekhada/InstagramAgent
pkill -f "node.*backend" && pkill -f "next.*dev" && pkill -f "python.*main.py" && pkill -f "flask"
lsof -ti:3001,3002,3003,5000 | xargs kill -9 2>/dev/null || true
```

---

## ⚡ Quick Start (All in One)

If you prefer to start everything in one command:

```bash
cd /Users/mehulshekhada/InstagramAgent
./start.sh
```

**Note**: The `start.sh` script runs services in the background. Use separate terminals for better control and logging.

---

## ✅ Verification

Check if services are running:

```bash
# Check ports
lsof -i :3001  # Backend
lsof -i :3003  # Dashboard
lsof -i :5000  # AI Engine
lsof -i :27017 # MongoDB
lsof -i :6379  # Redis
```

---

## 📝 Environment Variables

Make sure you have `.env` files configured:

- `backend/.env` - Backend configuration
- `dashboard/.env` - Dashboard configuration  
- `ai-engine/config.env` - AI Engine configuration

See `*.env.example` files for reference.


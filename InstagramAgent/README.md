# InstaGrowth AI

AI-powered Instagram automation platform by Shekhada Tech Labs.

## Overview

InstaGrowth AI is an intelligent Instagram automation platform that helps users grow their Instagram presence through AI-generated content, smart scheduling, and analytics-driven insights.

## Architecture

```
Next.js Dashboard → Node.js Backend → Queue (Redis) → Python AI Engine → Instagram API → MongoDB
```

## Features

- 🤖 **AI Content Generation**: Automated content creation with AI
- 📅 **Smart Scheduling**: Intelligent post scheduling with human-like delays
- 💰 **Monetization**: Affiliate tracking, client management, and SaaS features
- 📊 **Analytics**: Track KPIs including Reach, CTR, and Revenue

## Tech Stack

- **Frontend**: Next.js
- **Backend**: Node.js (Express)
- **AI Engine**: Python
- **Database**: MongoDB
- **Queue**: Redis
- **Job Queue**: Bull

## Project Structure

```
InstagramAgent/
├── backend/          # Node.js backend API
├── ai-engine/        # Python AI content generation
├── scheduler/        # Job scheduling system
├── monetization/     # Monetization features
├── dashboard/        # Next.js frontend
└── docs/            # Documentation
```

## Compliance Rules

- Human-like delays between actions
- No spam behavior
- One niche per account
- Respect Instagram rate limits

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.9+
- MongoDB
- Redis

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   # Backend
   cd backend && npm install
   
   # Dashboard
   cd dashboard && npm install
   
   # AI Engine
   cd ai-engine && pip install -r requirements.txt
   ```

3. Set up environment variables (see `.env.example` files)

4. Start services:
   ```bash
   # Start MongoDB and Redis
   # Start backend
   cd backend && npm run dev
   
   # Start dashboard
   cd dashboard && npm run dev
   
   # Start AI engine
   cd ai-engine && python main.py
   ```

## Monetization

- **Affiliate Programs**: Track affiliate links and commissions
- **Client Management**: Manage multiple client accounts
- **SaaS Features**: Subscription-based access

## KPIs

Track key performance indicators:
- **Reach**: Number of unique accounts reached
- **CTR**: Click-through rate
- **Revenue**: Generated revenue from monetization

## License

© 2024 Shekhada Tech Labs


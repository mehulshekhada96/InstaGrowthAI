# Monetization Module

This module handles monetization features including:
- Affiliate link tracking
- Client management
- Revenue tracking

The monetization routes are integrated into the main backend API.

## Features

- **Affiliate Links**: Track clicks, conversions, and revenue from affiliate programs
- **Client Management**: Manage multiple client accounts with subscription plans
- **Revenue Analytics**: Track revenue from affiliates and clients

## API Endpoints

All endpoints are prefixed with `/api/monetization`

- `GET /affiliates` - Get all affiliate links
- `POST /affiliates` - Create new affiliate link
- `GET /clients` - Get all clients
- `POST /clients` - Create new client
- `GET /revenue` - Get revenue summary


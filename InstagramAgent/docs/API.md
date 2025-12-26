# API Documentation

## Base URL
`http://localhost:3001/api`

## Authentication
Most endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Endpoints

### Authentication

#### Register
`POST /auth/register`
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

#### Login
`POST /auth/login`
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Get Current User
`GET /auth/me`

### Accounts

#### Get All Accounts
`GET /accounts`

#### Add Account
`POST /accounts`
```json
{
  "username": "instagram_username",
  "password": "password",
  "niche": "fitness",
  "complianceSettings": {
    "minDelaySeconds": 30,
    "maxDelaySeconds": 300,
    "actionsPerHour": 20
  }
}
```

#### Update Account
`PUT /accounts/:id`

#### Delete Account
`DELETE /accounts/:id`

### Content

#### Get All Content
`GET /content?accountId=&status=`

#### Create Content
`POST /content`
```json
{
  "accountId": "account_id",
  "type": "post",
  "caption": "Caption text",
  "imageUrl": "https://example.com/image.jpg",
  "hashtags": ["#hashtag1", "#hashtag2"],
  "scheduledFor": "2024-01-01T12:00:00Z",
  "useAI": true
}
```

#### Update Content
`PUT /content/:id`

#### Delete Content
`DELETE /content/:id`

### Scheduler

#### Schedule Content
`POST /scheduler/schedule`
```json
{
  "contentId": "content_id"
}
```

#### Get Scheduled Content
`GET /scheduler/scheduled`

### Analytics

#### Get Account Analytics
`GET /analytics/account/:accountId?startDate=&endDate=`

#### Get Content Analytics
`GET /analytics/content/:contentId`

### Monetization

#### Get Affiliate Links
`GET /monetization/affiliates`

#### Create Affiliate Link
`POST /monetization/affiliates`
```json
{
  "accountId": "account_id",
  "url": "https://example.com/product",
  "platform": "amazon",
  "affiliateId": "affiliate_id"
}
```

#### Get Clients
`GET /monetization/clients`

#### Create Client
`POST /monetization/clients`
```json
{
  "name": "Client Name",
  "email": "client@example.com",
  "accounts": ["account_id"],
  "subscriptionPlan": "premium",
  "monthlyFee": 99.99
}
```

#### Get Revenue Summary
`GET /monetization/revenue?startDate=&endDate=`


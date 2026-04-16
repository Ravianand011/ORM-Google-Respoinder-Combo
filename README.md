# ReplyIQ - Automated Review Response Platform

A full-stack platform for businesses to automatically respond to customer reviews on Google My Business, Google Maps, Zomato, Yelp, and other portals.

## Tech Stack

- **Frontend**: React 18 + Vite + React Router + TanStack Query + Zustand
- **Backend**: Node.js + Express + MongoDB/Mongoose + BullMQ
- **AI**: Anthropic Claude API for sentiment analysis and response generation
- **Database**: MongoDB
- **Queue**: Redis + BullMQ
- **Mobile**: Capacitor (web-to-mobile bridge)

## Quick Start

### Prerequisites

- Node.js 18+
- pnpm
- Docker & Docker Compose

### 1. Clone and Setup

```bash
# Clone the repo
cd replyiq

# Copy environment file
cp .env.example .env

# Edit .env with your API keys
# Required:
# - JWT_SECRET (min 32 chars)
# - ENCRYPTION_KEY (exactly 32 chars)
# - ANTHROPIC_API_KEY (from Anthropic console)
```

### 2. Start Infrastructure

```bash
# Start MongoDB and Redis
docker-compose up -d

# Verify containers
docker ps
```

### 3. Install Dependencies

```bash
# Install all packages
pnpm install

# Install backend
cd apps/backend && pnpm install

# Install web
cd apps/web && pnpm install
```

### 4. Start Development

```bash
# Start backend (terminal 1)
cd apps/backend && pnpm dev

# Start web (terminal 2)
cd apps/web && pnpm dev
```

### 5. Access

- Web: http://localhost:5173
- API: http://localhost:3000
- Health: http://localhost:3000/api/health

## Project Structure

```
replyiq/
├── apps/
│   ├── backend/          # Express API
│   │   └── src/
│   │       ├── models/   # MongoDB schemas
│   │       ├── routes/  # API endpoints
│   │       ├── services/ # AI & portal adapters
│   │       ├── jobs/    # BullMQ workers
│   │       └── utils/   # Utilities
│   └── web/             # React frontend
│       └── src/
│           ├── pages/   # Screen components
│           ├── components/
│           ├── store/   # Zustand state
│           └── services/ # API client
├── docker-compose.yaml
└── package.json
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Create organization + admin
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Profiles
- `GET /api/profiles` - List profiles
- `POST /api/profiles` - Add profile
- `PATCH /api/profiles/:id` - Update profile
- `DELETE /api/profiles/:id` - Delete profile

### Reviews
- `GET /api/reviews` - List reviews (paginated)
- `GET /api/reviews/:id` - Get review detail
- `PATCH /api/reviews/:id/respond` - Send response
- `PATCH /api/reviews/:id/ignore` - Ignore review

### Notifications
- `GET /api/notifications` - List notifications
- `PATCH /api/notifications/:id/read` - Mark read
- `PATCH /api/notifications/read-all` - Mark all read

### Analytics
- `GET /api/analytics?range=7d|30d|90d` - Get analytics

## Features

### 1. Multi-Portal Support
- Google My Business
- Google Maps
- Yelp
- Zomato (stub)
- Custom (stub)

### 2. AI-Powered Responses
- Sentiment analysis (Claude)
- Response generation (Claude)
- Auto-post for positive reviews

### 3. Real-Time Sync
- 15-minute polling via BullMQ
- Deduplication by externalReviewId

### 4. Push Notifications
- Push notifications for new reviews
- Firebase/Expo support

## Environment Variables

```env
# Database
DATABASE_URL=mongodb://replyiq:replyiq_password@localhost:27017/replyiq

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-min-32-chars-long

# Encryption (AES-256)
ENCRYPTION_KEY=your-32-char-encryption-key-here

# AI
ANTHROPIC_API_KEY=sk-ant-api03-...
```

## Deployment

### Docker (Recommended)

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f backend
```

### Manual

```bash
# Backend
cd apps/backend
pnpm build
pnpm start

# Web (build for production)
cd apps/web
pnpm build
# Deploy dist/ folder
```

## License

MIT
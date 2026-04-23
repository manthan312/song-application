# Music Streaming Backend API

Backend API server for the music streaming application. Built with Node.js, Express, and TypeScript.

## Features

- RESTful API for artist and song management
- Integration with Insoforge PostgreSQL database
- Firebase Storage for artist images with signed URLs
- GaanaAPI integration for audio streaming
- Rate limiting and security middleware

## Prerequisites

- Node.js 18+ and npm
- Insoforge PostgreSQL database
- Firebase project with Storage enabled
- GaanaAPI access credentials

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```

3. Configure environment variables in `.env`:
   - `INSOFORGE_API_KEY`: Your Insoforge API key
   - `INSOFORGE_DATABASE_URL`: Your Insoforge database connection URL
   - `FIREBASE_PROJECT_ID`: Firebase project ID
   - `FIREBASE_PRIVATE_KEY`: Firebase service account private key
   - `FIREBASE_CLIENT_EMAIL`: Firebase service account email
   - `FIREBASE_STORAGE_BUCKET`: Firebase storage bucket name
   - `GAANA_API_KEY`: Your GaanaAPI key

## Development

Run the development server with hot reload:
```bash
npm run dev
```

## Build

Compile TypeScript to JavaScript:
```bash
npm run build
```

## Production

Run the compiled application:
```bash
npm start
```

## API Endpoints

- `GET /health` - Health check endpoint
- `GET /artists` - Get all artists with image URLs
- `GET /songs/:artistId` - Get songs for a specific artist
- `GET /play/:songId` - Get streaming URL for a song

## Project Structure

```
backend/
├── src/
│   ├── config/       # Configuration and initialization
│   ├── middleware/   # Express middleware
│   ├── models/       # Data models and types
│   ├── routes/       # API route handlers
│   ├── services/     # Business logic and external services
│   └── index.ts      # Application entry point
├── dist/             # Compiled JavaScript (generated)
├── .env              # Environment variables (not in git)
├── .env.example      # Environment variables template
├── package.json      # Dependencies and scripts
└── tsconfig.json     # TypeScript configuration
```

## License

ISC

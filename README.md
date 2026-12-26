# Strello

A study productivity workspace that connects notes, a knowledge graph, quizzes, study sessions, Google Calendar, and Gmail in one app.

## Features

- Google OAuth sign-in with session-based authentication
- Supabase-backed users, notes, graph data, study sessions, and activity feeds
- Knowledge graph nodes and relationships for organizing concepts
- Context-based quiz generation from notes and graph data
- Study-session scheduling through Google Calendar
- Gmail inbox synchronization and email metadata tracking
- Express server that serves the application and its API

## Project structure

    server.js             Express server, auth, API routes, and integrations
    db.js                 Supabase client setup
    supabase-schema.sql   Database schema
    landing.html          Unauthenticated landing page
    app.html              Authenticated application shell
    css/                  Stylesheets
    js/                   Frontend JavaScript modules

## Run locally

### Prerequisites

- Node.js and npm
- A Supabase project
- Google OAuth credentials with Calendar and Gmail access enabled

### 1. Install dependencies

    git clone https://github.com/Chirag-2510/strello.git
    cd strello
    npm install

### 2. Configure environment variables

Create a file named .env in the project root:

    PORT=3000
    SESSION_SECRET=replace-with-a-long-random-string
    SUPABASE_URL=https://your-project.supabase.co
    SUPABASE_SERVICE_KEY=your-service-role-key
    GOOGLE_CLIENT_ID=your-google-client-id
    GOOGLE_CLIENT_SECRET=your-google-client-secret
    GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback

Run supabase-schema.sql in the Supabase SQL editor before using database-backed features. Add the redirect URI above to your Google OAuth client configuration.

### 3. Start the server

    npm start

Open http://localhost:3000 in your browser.

## Security notes

- Never commit .env, OAuth secrets, or the Supabase service-role key.
- The .env file is ignored by Git through .gitignore.
- Use a strong SESSION_SECRET in any deployed environment.

## Tech stack

- Node.js, Express, and express-session
- Supabase
- Google OAuth, Calendar API, and Gmail API
- HTML, CSS, and JavaScript

## License

MIT

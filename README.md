# BeatBuddy

A Spotify-inspired music streaming web application built with React, Node.js, Express, and PostgreSQL. BeatBuddy allows users to discover music, manage playlists, and share public playlists while keeping private playlists accessible only to their owners.

![React](https://img.shields.io/badge/React-19-blue)
![Vite](https://img.shields.io/badge/Vite-8-purple)
![Node.js](https://img.shields.io/badge/Node.js-22-green)
![Express](https://img.shields.io/badge/Express-5-black)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-blue)
![Prisma](https://img.shields.io/badge/ORM-Prisma%207-2D3748)

**Project Status:** Active Development

---

## Overview

BeatBuddy is a full-stack music streaming application designed to provide users with a simple and interactive music-listening experience.

The project focuses on building a complete frontend and backend workflow, including user authentication, persistent playlist management, public and private playlist visibility, and music discovery.

Unlike a purely frontend application, BeatBuddy uses a PostgreSQL database to persist user accounts and playlists. Backend APIs handle authentication, authorization, and playlist operations.

## Project Goals

- Build a full-stack music streaming application.
- Implement secure user authentication and session management.
- Develop persistent playlist creation and management.
- Support public and private playlist visibility.
- Allow users to discover public playlists and explore other users' profiles.
- Build a responsive and interactive music-player experience.
- Follow structured backend architecture and API development practices.

## Features

### Music Discovery
- Browse available songs.
- Explore trending, popular, and newly released music sections.
- Search songs dynamically.
- View song details, including title, artist, album, and cover art.

### Music Player
- Play and pause songs.
- Navigate between tracks.
- Seek through the currently playing track.
- Control volume and mute.
- Support continuous playback and other player controls implemented in the interface.

### User Authentication
- User registration and login.
- Password hashing using Argon2.
- Server-side session-based authentication.
- Persistent login sessions.
- Logout functionality.
- Protected backend routes.

### Playlist Management
- Create playlists.
- Rename and delete playlists.
- Add songs to playlists.
- Remove songs from playlists.
- Maintain playlist data in PostgreSQL.
- Automatically associate playlists with their owners.

### Playlist Visibility and Discovery
- Create public and private playlists.
- Public playlists can be discovered by other users.
- Private playlists are accessible only to their owners.
- Choose whether a public playlist appears on the owner's profile.
- Explore other users' public playlists.
- View playlists through their individual pages.

### User Interface
- Interactive sidebar with playlist navigation.
- Playlist management menus.
- Song action menus.
- Add-to-playlist modal.
- Contextual guided walkthrough.
- Responsive application layout.

---

## Tech Stack

### Frontend
- React 19
- Vite 8
- JavaScript
- CSS

### Backend
- Node.js
- Express 5
- PostgreSQL
- Prisma ORM 7
- `@prisma/adapter-pg`
- `pg`
- `express-session`
- `connect-pg-simple`
- Argon2
- Zod

### Development Tools
- Git and GitHub
- Visual Studio Code
- Postman
- Neon PostgreSQL

---

## Application Architecture

BeatBuddy follows a client-server architecture.

The React frontend communicates with the Express backend through REST APIs. The backend validates incoming requests, handles authentication and authorization, interacts with PostgreSQL through Prisma, and returns JSON responses.

```text
                 BeatBuddy
                     |
          +----------+----------+
          |                     |
      Frontend               Backend
       React                 Express
          |                     |
          |  REST API Requests  |
          +-------------------->|
                                |
                         Authentication
                         and Validation
                                |
                              Prisma
                                |
                           PostgreSQL
```

### Authentication Flow

BeatBuddy uses server-side session-based authentication.

1. A user registers or logs in through the frontend.
2. The backend validates the submitted information.
3. Passwords are verified or securely hashed using Argon2.
4. The backend creates a server-side session.
5. The session identifier is stored in an HTTP-only cookie.
6. Subsequent authenticated requests include the session cookie.
7. The backend identifies the user using the session stored on the server.

### Playlist Data Flow

1. The authenticated user requests their playlists.
2. The frontend sends a request to the playlist API.
3. The backend identifies the user through their session.
4. Prisma retrieves the relevant playlist data from PostgreSQL.
5. The backend returns the playlists along with their associated songs.
6. The frontend updates the application state.

---

## Project Structure

```text
BeatBuddy/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── middleware/
│   │   └── requireAuth.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── playlists.js
│   ├── prisma/
│   │   └── schema.prisma
│   ├── db.js
│   ├── server.js
│   ├── package.json
│   └── prisma.config.ts
│
└── README.md
```

*The structure above highlights the main application files. Additional files and components may exist in the project.*

---

## Getting Started

Follow these instructions to run BeatBuddy locally.

### Prerequisites

Make sure you have the following installed:

- Node.js 22 or a compatible version satisfying the project dependencies.
- npm.
- PostgreSQL database (a Neon PostgreSQL database can also be used).
- Git.

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd BeatBuddy
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Install Backend Dependencies

Open another terminal:

```bash
cd backend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend` directory.

```env
PORT=5000
DATABASE_URL="your_postgresql_connection_string"
SESSION_SECRET="your_secure_random_secret"
NODE_ENV=development
```

Replace the database connection string with your PostgreSQL or Neon connection string.

Use a strong, randomly generated value for `SESSION_SECRET`.

**Important:** Never commit your `.env` file or expose database credentials and session secrets publicly.

### 5. Set Up the Database

From the backend directory, run:

```bash
npx prisma migrate deploy
npx prisma generate
```

These commands apply the existing database migrations and generate the Prisma Client.

### 6. Run the Backend

From the backend directory:

```bash
npm start
```

The backend runs at:

```text
http://localhost:5000
```

### 7. Run the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

Open the frontend URL in your browser to use BeatBuddy.

---

## API Documentation

The backend exposes REST APIs for authentication and playlist management.

### Authentication APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Log in an existing user | No |
| GET | `/api/auth/me` | Retrieve the current user | Yes |
| POST | `/api/auth/logout` | Log out the current user | Yes |

### Playlist APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/playlists/me` | Retrieve the logged-in user's playlists | Yes |
| GET | `/api/playlists/discover` | Discover public playlists | No |
| GET | `/api/playlists/profile/:userId` | Retrieve a user's public profile playlists | No |
| GET | `/api/playlists/:id` | Retrieve a playlist | Depends on visibility |
| POST | `/api/playlists` | Create a playlist | Yes |
| PATCH | `/api/playlists/:id` | Update playlist details | Yes, owner |
| DELETE | `/api/playlists/:id` | Delete a playlist | Yes, owner |
| POST | `/api/playlists/:id/songs` | Add a song to a playlist | Yes, owner |
| DELETE | `/api/playlists/:id/songs/:songId` | Remove a song from a playlist | Yes, owner |

### API Authentication and Authorization

- Protected endpoints require a valid server-side session.
- Playlist ownership is verified using the authenticated user's session ID.
- Users cannot modify or delete playlists belonging to other users.
- Private playlists are restricted to their owners.
- Public playlists can be accessed by other users.
- Request data is validated before database operations.

---

## Database Design

BeatBuddy uses PostgreSQL for persistent storage and Prisma ORM for database access.

The main database models are:

### Users
Stores user account information.

- Unique email address.
- Username.
- Hashed password.
- Account creation timestamp.

### Songs
Stores available song information.

- Song title.
- Artist.
- Album.
- Duration.
- Audio URL.
- Cover image URL.

### Playlists
Stores playlists created by users.

- Playlist name.
- Owner ID.
- Visibility (`PUBLIC` or `PRIVATE`).
- Profile visibility (`is_on_profile`).
- Creation timestamp.

### Playlist Songs
Represents the many-to-many relationship between playlists and songs.

- Playlist ID.
- Song ID.
- Added timestamp.
- Unique playlist-song constraint to prevent duplicate entries.

### User Sessions
Stores server-side session information.

Session storage is managed by `connect-pg-simple` and is separate from the Prisma application models.

For the complete database schema, refer to [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma).

---

## Security and Validation

Security is an important part of the BeatBuddy backend.

The application includes:

- Argon2 password hashing.
- Server-side session management.
- HTTP-only session cookies.
- Session regeneration during login.
- Session destruction during logout.
- Authentication middleware for protected routes.
- Ownership checks for playlist operations.
- Zod request validation.
- Safe user data selection to avoid exposing password hashes.
- Database constraints to maintain data integrity.
- CORS configuration for the frontend origin.

---

## Important Design Decisions

### Session-Based Authentication

Instead of storing authentication tokens in browser storage, BeatBuddy uses server-side sessions with HTTP-only cookies.

This allows the backend to manage authentication state and validate protected requests.

### Playlist Visibility

Playlists support two visibility states:

- **PUBLIC:** Other users can access the playlist.
- **PRIVATE:** Only the playlist owner can access it.

Public playlists also have an `is_on_profile` property. This controls whether a public playlist is displayed on the owner's profile without preventing access through its playlist URL.

Private playlists are never displayed on public profiles.

### Database-Backed Playlists

Playlist data is stored in PostgreSQL rather than only in React state.

This ensures that playlists and their contents persist across page refreshes and user sessions.

---

## Future Improvements

Potential areas for further development include:

- Integration with a reliable music catalogue and playable audio sources.
- Improved music playback reliability.
- Enhanced recommendations and personalized discovery.
- Improved search functionality.
- Additional user profile features.
- More comprehensive automated backend and frontend tests.
- Deployment and production configuration.
- Further UI and accessibility improvements.

---

## Contributing

Contributions and suggestions are welcome.

If you would like to contribute:

1. Fork the repository.
2. Create a new feature branch.
3. Make your changes.
4. Test your changes.
5. Submit a pull request describing your contribution.

---

## License

No root-level project license has been specified yet.

Until a license is added, the repository should not be assumed to grant permission for reuse, modification, or redistribution.

---

**Built as a full-stack development project to explore frontend engineering, backend API development, authentication, database design, and persistent application workflows.**
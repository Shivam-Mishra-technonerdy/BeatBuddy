import express from 'express';
import cors from 'cors';
import testValidationRoutes from "./routes/testValidation.js";
import authRoutes from "./routes/auth.js";
import playlistRoutes from "./routes/playlists.js";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import prisma, { pool } from './db.js'; // Import our single, secure Prisma instance

const PgSession = connectPgSimple(session);

const sessionStore = new PgSession({
    pool: pool,
    tableName: "user_sessions",
    createTableIfMissing: true
});

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
app.use(express.json());

app.use(session({
    name: "beatbuddy.sid",
    store: sessionStore,
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000
    }
}));

// Temporary validation testing route
app.use("/api/test", testValidationRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/playlists", playlistRoutes);

// 1. Fetch All Songs Catalog
app.get('/api/songs', async (req, res) => {
  try {
    const allSongs = await prisma.songs.findMany();
    res.json(allSongs);
  } catch (error) {
    console.error("❌ Prisma songs fetch failed:", error);
    res.status(500).json({ error: "Internal server error fetching songs." });
  }
});

// 2. Base API Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: "Healthy", message: "BeatBuddy API Server is live! 🎧" });
});

app.listen(PORT, () => {
  console.log(`🚀 Industry-grade BeatBuddy Server running on http://localhost:${PORT}`);
});

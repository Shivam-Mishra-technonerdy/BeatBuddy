import express from "express";
import { z } from "zod";
import prisma from "../db.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

// -------------------- VALIDATION SCHEMAS --------------------

const createPlaylistSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Playlist name is required")
    .max(100, "Playlist name must be 100 characters or fewer"),
});

const updatePlaylistSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Playlist name cannot be empty")
      .max(100, "Playlist name must be 100 characters or fewer")
      .optional(),
    visibility: z.enum(["PUBLIC", "PRIVATE"]).optional(),
    is_on_profile: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.visibility !== undefined ||
      data.is_on_profile !== undefined,
    {
      message:
        "At least one field (name, visibility, or is_on_profile) must be provided",
    }
  );

const addSongSchema = z.object({
  songId: z.coerce
    .number()
    .int("songId must be an integer")
    .positive("songId must be a positive integer"),
});

// -------------------- SHARED SELECTS & HELPERS --------------------

const PUBLIC_USER_SELECT = {
  id: true,
  username: true,
};

const PLAYLIST_WITH_SONGS_INCLUDE = {
  users: {
    select: PUBLIC_USER_SELECT,
  },
  playlist_songs: {
    orderBy: { added_at: "asc" },
    include: {
      songs: true,
    },
  },
};

function parsePositiveInt(raw) {
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) {
    return null;
  }
  const num = Number(raw);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

function formatValidationErrors(zodError) {
  return zodError.issues.map((issue) => ({
    field: issue.path[0] ?? "body",
    message: issue.message,
  }));
}

async function getOwnedPlaylist(playlistId, userId, res) {
  const playlist = await prisma.playlists.findUnique({
    where: { id: playlistId },
  });

  if (!playlist) {
    res.status(404).json({
      success: false,
      message: "Playlist not found",
    });
    return null;
  }

  if (playlist.user_id !== userId) {
    res.status(403).json({
      success: false,
      message: "You do not have permission to modify this playlist",
    });
    return null;
  }

  return playlist;
}

// -------------------- A. GET /api/playlists/me --------------------
// Authentication required. Returns all playlists (PUBLIC & PRIVATE) owned by current user.

router.get("/me", requireAuth, async (req, res) => {
  try {
    const playlists = await prisma.playlists.findMany({
      where: { user_id: req.session.userId },
      orderBy: { created_at: "desc" },
      include: PLAYLIST_WITH_SONGS_INCLUDE,
    });

    return res.status(200).json({
      success: true,
      playlists,
    });
  } catch (error) {
    console.error("Error fetching user playlists:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// -------------------- B. GET /api/playlists/discover --------------------
// Public endpoint. Returns discoverable PUBLIC playlists (even if is_on_profile = false).

router.get("/discover", async (req, res) => {
  try {
    const playlists = await prisma.playlists.findMany({
      where: { visibility: "PUBLIC" },
      orderBy: { created_at: "desc" },
      include: PLAYLIST_WITH_SONGS_INCLUDE,
    });

    return res.status(200).json({
      success: true,
      playlists,
    });
  } catch (error) {
    console.error("Error fetching discoverable playlists:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// -------------------- C. GET /api/playlists/profile/:userId --------------------
// Public endpoint. Returns PUBLIC playlists with is_on_profile = true + public user info.

router.get("/profile/:userId", async (req, res) => {
  try {
    const userId = parsePositiveInt(req.params.userId);
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: PUBLIC_USER_SELECT,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const playlists = await prisma.playlists.findMany({
      where: {
        user_id: userId,
        visibility: "PUBLIC",
        is_on_profile: true,
      },
      orderBy: { created_at: "desc" },
      include: PLAYLIST_WITH_SONGS_INCLUDE,
    });

    return res.status(200).json({
      success: true,
      user,
      playlists,
    });
  } catch (error) {
    console.error("Error fetching user profile playlists:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// -------------------- E. POST /api/playlists --------------------
// Authentication required. Creates a new playlist owned by req.session.userId.

router.post("/", requireAuth, async (req, res) => {
  try {
    const result = createPlaylistSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid playlist data",
        errors: formatValidationErrors(result.error),
      });
    }

    const playlist = await prisma.playlists.create({
      data: {
        name: result.data.name,
        user_id: req.session.userId,
      },
      include: PLAYLIST_WITH_SONGS_INCLUDE,
    });

    return res.status(201).json({
      success: true,
      message: "Playlist created successfully",
      playlist,
    });
  } catch (error) {
    console.error("Error creating playlist:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// -------------------- D. GET /api/playlists/:id --------------------
// Public with visibility enforcement (PUBLIC -> anyone; PRIVATE -> owner only).

router.get("/:id", async (req, res) => {
  try {
    const playlistId = parsePositiveInt(req.params.id);
    if (!playlistId) {
      return res.status(400).json({
        success: false,
        message: "Invalid playlist ID",
      });
    }

    const playlist = await prisma.playlists.findUnique({
      where: { id: playlistId },
      include: PLAYLIST_WITH_SONGS_INCLUDE,
    });

    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: "Playlist not found",
      });
    }

    if (playlist.visibility === "PRIVATE") {
      if (!req.session?.userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required to view this private playlist",
        });
      }
      if (playlist.user_id !== req.session.userId) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to view this private playlist",
        });
      }
    }

    return res.status(200).json({
      success: true,
      playlist,
    });
  } catch (error) {
    console.error("Error fetching playlist:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// -------------------- F. PATCH /api/playlists/:id --------------------
// Authentication and ownership required. Updates name, visibility, and is_on_profile.

router.patch("/:id", requireAuth, async (req, res) => {
  try {
    const playlistId = parsePositiveInt(req.params.id);
    if (!playlistId) {
      return res.status(400).json({
        success: false,
        message: "Invalid playlist ID",
      });
    }

    const result = updatePlaylistSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid playlist update data",
        errors: formatValidationErrors(result.error),
      });
    }

    const existing = await getOwnedPlaylist(playlistId, req.session.userId, res);
    if (!existing) return;

    const { name, visibility, is_on_profile } = result.data;
    const nextVisibility = visibility ?? existing.visibility;

    // Enforce visibility rule: PRIVATE playlists must always have is_on_profile = false
    const nextIsOnProfile =
      nextVisibility === "PRIVATE"
        ? false
        : is_on_profile ?? existing.is_on_profile;

    const updateData = {
      visibility: nextVisibility,
      is_on_profile: nextIsOnProfile,
    };
    if (name !== undefined) {
      updateData.name = name;
    }

    const updatedPlaylist = await prisma.playlists.update({
      where: { id: playlistId },
      data: updateData,
      include: PLAYLIST_WITH_SONGS_INCLUDE,
    });

    return res.status(200).json({
      success: true,
      message: "Playlist updated successfully",
      playlist: updatedPlaylist,
    });
  } catch (error) {
    console.error("Error updating playlist:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// -------------------- G. DELETE /api/playlists/:id --------------------
// Authentication and ownership required. Deletes playlist (cascade handles playlist_songs).

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const playlistId = parsePositiveInt(req.params.id);
    if (!playlistId) {
      return res.status(400).json({
        success: false,
        message: "Invalid playlist ID",
      });
    }

    const existing = await getOwnedPlaylist(playlistId, req.session.userId, res);
    if (!existing) return;

    await prisma.playlists.delete({
      where: { id: playlistId },
    });

    return res.status(200).json({
      success: true,
      message: "Playlist deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting playlist:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// -------------------- H. POST /api/playlists/:id/songs --------------------
// Authentication and ownership required. Adds a song to the playlist.

router.post("/:id/songs", requireAuth, async (req, res) => {
  try {
    const playlistId = parsePositiveInt(req.params.id);
    if (!playlistId) {
      return res.status(400).json({
        success: false,
        message: "Invalid playlist ID",
      });
    }

    const result = addSongSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid song data",
        errors: formatValidationErrors(result.error),
      });
    }

    const { songId } = result.data;

    const playlist = await getOwnedPlaylist(playlistId, req.session.userId, res);
    if (!playlist) return;

    const song = await prisma.songs.findUnique({
      where: { id: songId },
    });

    if (!song) {
      return res.status(404).json({
        success: false,
        message: "Song not found",
      });
    }

    const existingEntry = await prisma.playlist_songs.findUnique({
      where: {
        playlist_id_song_id: {
          playlist_id: playlistId,
          song_id: songId,
        },
      },
    });

    if (existingEntry) {
      return res.status(409).json({
        success: false,
        message: "Song is already in this playlist",
      });
    }

    const playlistSong = await prisma.playlist_songs.create({
      data: {
        playlist_id: playlistId,
        song_id: songId,
      },
      include: {
        songs: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Song added to playlist",
      playlistSong,
    });
  } catch (error) {
    if (error?.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Song is already in this playlist",
      });
    }

    console.error("Error adding song to playlist:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// -------------------- I. DELETE /api/playlists/:id/songs/:songId --------------------
// Authentication and ownership required. Removes a song from the playlist.

router.delete("/:id/songs/:songId", requireAuth, async (req, res) => {
  try {
    const playlistId = parsePositiveInt(req.params.id);
    if (!playlistId) {
      return res.status(400).json({
        success: false,
        message: "Invalid playlist ID",
      });
    }

    const songId = parsePositiveInt(req.params.songId);
    if (!songId) {
      return res.status(400).json({
        success: false,
        message: "Invalid song ID",
      });
    }

    const playlist = await getOwnedPlaylist(playlistId, req.session.userId, res);
    if (!playlist) return;

    const existingEntry = await prisma.playlist_songs.findUnique({
      where: {
        playlist_id_song_id: {
          playlist_id: playlistId,
          song_id: songId,
        },
      },
    });

    if (!existingEntry) {
      return res.status(404).json({
        success: false,
        message: "Song is not in this playlist",
      });
    }

    await prisma.playlist_songs.delete({
      where: {
        playlist_id_song_id: {
          playlist_id: playlistId,
          song_id: songId,
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: "Song removed from playlist",
    });
  } catch (error) {
    if (error?.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Song is not in this playlist",
      });
    }

    console.error("Error removing song from playlist:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

export default router;

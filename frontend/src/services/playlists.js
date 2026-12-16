const API_BASE = 'http://localhost:5000/api/playlists';

export class PlaylistApiError extends Error {
  constructor(message, { status = 0, errors = null, isNetworkError = false } = {}) {
    super(message);
    this.name = 'PlaylistApiError';
    this.status = status;
    this.errors = errors;
    this.isNetworkError = isNetworkError;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new PlaylistApiError(
      'Unable to reach the server. Please check that the backend is running and try again.',
      { status: 0, isNetworkError: true }
    );
  }

  let data = null;
  if (response.status !== 204) {
    try {
      const text = await response.text();
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      `Request failed with status ${response.status}`;

    throw new PlaylistApiError(message, {
      status: response.status,
      errors: Array.isArray(data?.errors) ? data.errors : null,
      isNetworkError: false,
    });
  }

  return data;
}

export async function getMyPlaylists() {
  return request('/me', {
    method: 'GET',
  });
}

export async function getDiscoveredPlaylists() {
  return request('/discover', {
    method: 'GET',
  });
}

export async function getUserProfilePlaylists(userId) {
  return request(`/profile/${encodeURIComponent(userId)}`, {
    method: 'GET',
  });
}

export async function getPlaylistById(playlistId) {
  return request(`/${encodeURIComponent(playlistId)}`, {
    method: 'GET',
  });
}

export async function createPlaylist({ name }) {
  return request('', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
}

export async function updatePlaylist(
  playlistId,
  { name, visibility, is_on_profile } = {}
) {
  const payload = {};
  if (name !== undefined) payload.name = name;
  if (visibility !== undefined) payload.visibility = visibility;
  if (is_on_profile !== undefined) payload.is_on_profile = is_on_profile;

  return request(`/${encodeURIComponent(playlistId)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deletePlaylist(playlistId) {
  return request(`/${encodeURIComponent(playlistId)}`, {
    method: 'DELETE',
  });
}

export async function addSongToPlaylist(playlistId, songId) {
  return request(`/${encodeURIComponent(playlistId)}/songs`, {
    method: 'POST',
    body: JSON.stringify({ songId }),
  });
}

export async function removeSongFromPlaylist(playlistId, songId) {
  return request(`/${encodeURIComponent(playlistId)}/songs/${encodeURIComponent(songId)}`, {
    method: 'DELETE',
  });
}

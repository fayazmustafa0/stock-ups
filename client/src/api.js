/* Where the Express server lives. Override with VITE_API_URL in client/.env */
const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:9000";

/* Shared fetch wrapper: JSON in, JSON out, readable errors */
const request = async (path, options = {}) => {
    let response;
    try {
        response = await fetch(`${API_BASE}${path}`, {
            headers: { "Content-Type": "application/json" },
            ...options
        });
    } catch {
        throw new Error("Can't reach the StockUp server. Check your connection and try again.");
    }

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
        const error = new Error(body.message ?? `Request failed (${response.status})`);
        error.status = response.status;
        throw error;
    }
    return body;
};

/* Latest quote for each ticker symbol */
export const getQuotes = async (symbols) =>
    (await request(`/api/finnhub/quotes?symbols=${symbols.join(",")}`)).data;

/* Symbols matching a company name or ticker */
export const searchSymbols = async (query) =>
    (await request(`/api/finnhub/search?q=${encodeURIComponent(query)}`)).data;

/* Returns the (non-privileged) user on success */
export const login = async (username, password) =>
    (await request("/api/users/login", {
        method: "POST",
        body: JSON.stringify({ username, password })
    })).user;

/* Resolves with the server's confirmation message */
export const signup = async ({ firstname, lastname, username, password }) =>
    (await request("/api/users", {
        method: "POST",
        body: JSON.stringify({ firstname, lastname, username, password })
    })).message;

export const getWatchlist = async (userId) =>
    (await request(`/api/watchlist/${encodeURIComponent(userId)}`)).data;

export const addToWatchlist = async (userId, symbol, description) =>
    await request("/api/watchlist", {
        method: "POST",
        body: JSON.stringify({ userId, symbol, description })
    });

export const removeFromWatchlist = async (userId, symbol) =>
    await request(`/api/watchlist/${encodeURIComponent(userId)}/${encodeURIComponent(symbol)}`, {
        method: "DELETE"
    });

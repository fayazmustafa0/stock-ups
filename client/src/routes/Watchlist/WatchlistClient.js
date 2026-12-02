import { getQuotes } from "../../api";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:9000";

const watchlistRequest = async (path, options = {}) => {
    let response;
    try {
        response = await fetch(`${API_BASE}${path}`, {
            headers: { "Content-Type": "application/json" },
            ...options
        });
    } catch {
        throw new Error("Can't reach the server. Check your connection and try again.");
    }

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
        const error = new Error(body.message ?? `Request failed (${response.status})`);
        error.status = response.status;
        throw error;
    }
    return body;
};

const getUserId = (user) => user?._id ?? user?.id ?? user?.username;

export const fetchWatchlistItems = async (user) => {
    const userId = getUserId(user);
    if (!userId) {
        throw new Error("You must be signed in to view your watchlist.");
    }
    const data = await watchlistRequest(`/api/watchlist/${encodeURIComponent(userId)}`);
    return Array.isArray(data) ? data : (data.watchlist ?? data.items ?? data.data ?? []);
};

export const addStockToWatchlist = async (user, stock) => {
    const userId = getUserId(user);
    if (!userId) {
        throw new Error("Please log in to save stocks to your watchlist.");
    }
    const symbol = (stock.symbol ?? stock.ticker ?? "").trim().toUpperCase();
    if (!symbol) {
        throw new Error("Invalid stock symbol.");
    }
    return watchlistRequest(`/api/watchlist/${encodeURIComponent(userId)}`, {
        method: "POST",
        body: JSON.stringify({
            symbol,
            description: stock.description ?? stock.name ?? symbol
        })
    });
};

export const removeStockFromWatchlist = async (user, symbol) => {
    const userId = getUserId(user);
    if (!userId) {
        throw new Error("You must be signed in to remove stocks.");
    }
    const cleanSymbol = symbol.trim().toUpperCase();
    return watchlistRequest(
        `/api/watchlist/${encodeURIComponent(userId)}/${encodeURIComponent(cleanSymbol)}`,
        { method: "DELETE" }
    );
};

export const loadWatchlistWithQuotes = async (user) => {
    const items = await fetchWatchlistItems(user);
    if (items.length === 0) {
        return [];
    }

    const symbols = items
        .map((item) => (typeof item === "string" ? item : (item.symbol ?? item.ticker)))
        .filter(Boolean)
        .map((s) => s.toUpperCase());

    let quotesBySymbol = {};
    try {
        const quoteData = await getQuotes(symbols);
        if (Array.isArray(quoteData)) {
            quoteData.forEach((q) => {
                if (q?.symbol) quotesBySymbol[q.symbol.toUpperCase()] = q;
            });
        } else if (quoteData && typeof quoteData === "object") {
            Object.entries(quoteData).forEach(([k, v]) => {
                quotesBySymbol[k.toUpperCase()] = v;
            });
        }
    } catch {
        quotesBySymbol = {};
    }

    return items.map((item) => {
        const symbol = (typeof item === "string" ? item : (item.symbol ?? item.ticker ?? "")).toUpperCase();
        const description = typeof item === "object" ? (item.description ?? item.name ?? "") : "";
        const quote = quotesBySymbol[symbol];
        const price =
            quote?.c ?? quote?.price ?? quote?.currentPrice ?? (typeof item === "object" ? item.price : null);

        return {
            symbol,
            description,
            price: typeof price === "number" && Number.isFinite(price) ? price : null
        };
    });
};
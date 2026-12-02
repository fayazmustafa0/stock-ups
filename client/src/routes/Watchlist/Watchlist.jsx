import { useEffect, useState, useCallback } from "react";
import { Link, useOutletContext } from "react-router";
import { loadWatchlistWithQuotes, removeStockFromWatchlist } from "./WatchlistClient";

const Watchlist = () => {
    const { user } = useOutletContext();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [removingSymbol, setRemovingSymbol] = useState("");

    const refreshWatchlist = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        setError("");
        try {
            const loaded = await loadWatchlistWithQuotes(user);
            setItems(loaded);
        } catch (err) {
            setError(err.message || "Unable to load watchlist.");
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (!user) {
            setItems([]);
            return;
        }
        refreshWatchlist();
    }, [user, refreshWatchlist]);

    const handleRemove = async (symbol) => {
        setRemovingSymbol(symbol);
        setError("");
        try {
            await removeStockFromWatchlist(user, symbol);
            setItems((prev) => prev.filter((item) => item.symbol !== symbol));
        } catch (err) {
            setError(err.message || `Could not remove ${symbol}.`);
        } finally {
            setRemovingSymbol("");
        }
    };

    if (!user) {
        return (
            <main className="container page">
                <h1>Your watchlist</h1>
                <p className="page-lede">Log in to see the stocks you follow.</p>
                <p style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
                    <Link to="/login" className="btn btn-primary">Log in</Link>
                    <Link to="/signup" className="btn btn-ghost">Create account</Link>
                </p>
            </main>
        );
    }

    return (
        <main className="container page">
            <h1>Your watchlist</h1>

            {loading && <p role="status">Loading watchlist...</p>}
            {error && <p role="alert" className="form-error">{error}</p>}

            {!loading && !error && items.length === 0 && (
                <p className="page-lede">
                    Your watchlist is empty. <Link to="/browse">Browse stocks</Link> to find ones you want to follow.
                </p>
            )}

            {!loading && items.length > 0 && (
                <ul className="watchlist-list">
                    {items.map((item) => (
                        <li key={item.symbol} className="watchlist-item">
                            <span>
                                <strong>{item.symbol}</strong>
                                {item.description ? ` — ${item.description}` : ""}
                            </span>
                            <span>
                                {item.price !== null ? `$${item.price.toFixed(2)}` : "Price unavailable"}
                            </span>
                            <button
                                type="button"
                                className="btn btn-ghost"
                                onClick={() => handleRemove(item.symbol)}
                                disabled={removingSymbol === item.symbol}
                            >
                                {removingSymbol === item.symbol ? "Removing..." : "Remove"}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </main>
    );
};

export default Watchlist;
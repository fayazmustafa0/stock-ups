import { useState } from "react";
import { useOutletContext } from "react-router";
import { addStockToWatchlist } from "./WatchlistClient";

const WatchlistButton = ({ stock }) => {
    const context = useOutletContext();
    const user = context?.user;
    const [status, setStatus] = useState("idle");
    const [message, setMessage] = useState("");

    const handleSave = async () => {
        setStatus("saving");
        setMessage("");
        try {
            await addStockToWatchlist(user, stock);
            setStatus("saved");
            setMessage(`Added ${stock.symbol} to watchlist.`);
        } catch (err) {
            setStatus("error");
            setMessage(err.message || "Could not save stock.");
        }
    };

    return (
        <div className="watchlist-action">
            <button
                type="button"
                className="btn btn-primary"
                onClick={handleSave}
                disabled={status === "saving"}
            >
                {status === "saving" ? "Saving..." : status === "saved" ? "Saved" : "Add to Watchlist"}
            </button>
            {message && (
                <span role={status === "error" ? "alert" : "status"} className={status === "error" ? "form-error" : "browse-note"}>
                    {message}
                </span>
            )}
        </div>
    );
};

export default WatchlistButton;
const express = require("express");
const router = express.Router();

const normalizeUserKey = (userId) => String(userId ?? "").toLowerCase().trim();
const normalizeSymbol = (symbol) => String(symbol ?? "").toUpperCase().trim();

router.get("/:userId", async (req, res) => {
    const userId = normalizeUserKey(req.params.userId);
    if (!userId) {
        return res.status(400).json({ message: "User ID is required." });
    }

    try {
        const watchlistCollection = req.db.collection("watchlist");
        const items = await watchlistCollection
            .find({ userId })
            .sort({ dateAdded: -1 })
            .toArray();

        return res.status(200).json({ data: items });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Failed to load watchlist." });
    }
});

router.post("/:userId", async (req, res) => {
    const userId = normalizeUserKey(req.params.userId);
    const symbol = normalizeSymbol(req.body?.symbol);
    const description = String(req.body?.description ?? req.body?.name ?? symbol).trim();

    if (!userId || !symbol) {
        return res.status(400).json({ message: "User ID and stock symbol are required." });
    }

    try {
        const watchlistCollection = req.db.collection("watchlist");
        const existing = await watchlistCollection.findOne({ userId, symbol });

        if (existing) {
            return res.status(409).json({ message: `${symbol} is already in your watchlist.` });
        }

        const entry = {
            userId,
            symbol,
            description,
            dateAdded: new Date()
        };

        await watchlistCollection.insertOne(entry);
        return res.status(201).json({ message: `${symbol} added to watchlist.`, item: entry });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Failed to save stock to watchlist." });
    }
});

router.delete("/:userId/:symbol", async (req, res) => {
    const userId = normalizeUserKey(req.params.userId);
    const symbol = normalizeSymbol(req.params.symbol);

    if (!userId || !symbol) {
        return res.status(400).json({ message: "User ID and stock symbol are required." });
    }

    try {
        const watchlistCollection = req.db.collection("watchlist");
        const result = await watchlistCollection.deleteOne({ userId, symbol });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: `${symbol} was not found in your watchlist.` });
        }

        return res.status(200).json({ message: `${symbol} removed from watchlist.` });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Failed to remove stock from watchlist." });
    }
});

module.exports = router;
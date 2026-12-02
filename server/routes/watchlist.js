const express = require("express");
const router = express.Router();

router.get("/:userId", async (req, res) => {
    try {
        const stocks = await req.db.collection("watchlist")
            .find({ userId: req.params.userId }).toArray();

        res.json({ data: stocks });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

router.post("/", async (req, res) => {
    const { userId, symbol, description } = req.body;

    if (!userId || !symbol) {
        return res.status(400).json({ message: "Missing information" });
    }

    try {
        await req.db.collection("watchlist").updateOne(
            { userId, symbol },
            { $setOnInsert: {
                userId,
                symbol,
                description,
                dateAdded: new Date()
            }},
            { upsert: true }
        );

        res.json({ message: "Stock added to watchlist" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

router.delete("/:userId/:symbol", async (req, res) => {
    try {
        await req.db.collection("watchlist").deleteOne({
            userId: req.params.userId,
            symbol: req.params.symbol
        });

        res.json({ message: "Stock removed" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;

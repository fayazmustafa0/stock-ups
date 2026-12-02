const express = require("express");
const finnhub = require("finnhub");
const router = express.Router();

/* The .env currently spells this FINHUB_KEY; accept both spellings */
const finnKey = () => process.env.FINNHUB_KEY;

/* One client per API key (created lazily so the key is read after dotenv loads) */
let client = null;
let clientKey = null;
const getClient = () => {
    const key = finnKey();
    if (!client || clientKey !== key) {
        client = new finnhub.DefaultApi(key);
        clientKey = key;
    }
    return client;
};

/* The package uses Node-style callbacks: (error, data, response).
   Wrap a call in a Promise so the routes can use async/await. */
const callFinnhub = (method, ...args) =>
    new Promise((resolve, reject) => {
        getClient()[method](...args, (error, data) => {
            if (error) {
                /* On HTTP errors the package passes the parsed response body,
                   e.g. { error: "Invalid API key" }, not an Error object */
                reject(
                    error instanceof Error
                        ? error
                        : new Error(error.error ?? (typeof error === "string" ? error : "Finnhub request failed"))
                );
            } else {
                resolve(data);
            }
        });
    });

/* Finnhub's free tier allows 60 calls/minute. Cache each quote briefly so a
   page full of visitors polling the ticker doesn't burn through the limit. */
const QUOTE_TTL_MS = 20 * 1000;
const quoteCache = new Map(); /* symbol -> { at, data } */

/* Tickers look like AAPL, BRK.B, RDS-A ... reject anything else */
const SYMBOL_PATTERN = /^[A-Z][A-Z0-9.\-]{0,9}$/;

/* Fetch (or reuse) one quote, reshaped into friendlier field names */
const getQuote = async (symbol) => {
    const cached = quoteCache.get(symbol);
    if (cached && Date.now() - cached.at < QUOTE_TTL_MS) {
        return cached.data;
    }

    const quote = await callFinnhub("quote", symbol);

    /* Finnhub answers unknown symbols with all zeros instead of an error */
    if (!quote || !quote.c) {
        throw new Error(`No quote available for ${symbol}`);
    }

    const data = {
        symbol,
        price: quote.c,
        change: quote.d,
        changePercent: quote.dp,
        high: quote.h,
        low: quote.l,
        open: quote.o,
        previousClose: quote.pc,
        timestamp: quote.t /* unix seconds of the last trade */
    };
    quoteCache.set(symbol, { at: Date.now(), data });
    return data;
};

/* /api/finnhub/quotes?symbols=AAPL,MSFT (GET) -> latest quote for each symbol.
   Outside market hours Finnhub returns the previous close, which is what the
   ticker shows as its "historical" data. */
router.get("/quotes", async (req, res) => {
    if (!finnKey()) {
        return res.status(503).json({ message: "Finnhub API key is not configured." });
    }

    const symbols = String(req.query.symbols ?? "")
        .split(",")
        .map((symbol) => symbol.trim().toUpperCase())
        .filter(Boolean);

    if (symbols.length === 0 || symbols.length > 10 || !symbols.every((s) => SYMBOL_PATTERN.test(s))) {
        return res.status(400).json({
            message: "Provide 1-10 valid ticker symbols, e.g. ?symbols=AAPL,MSFT"
        });
    }

    /* One bad symbol shouldn't sink the others */
    const results = await Promise.allSettled(symbols.map(getQuote));
    const data = results
        .filter((result) => result.status === "fulfilled")
        .map((result) => result.value);

    if (data.length === 0) {
        console.error("Quote lookup failed:", results[0].reason);
        return res.status(502).json({ message: "Could not load quotes from Finnhub." });
    }

    res.status(200).json({ data });
});

/* /api/finnhub/search?q=apple (GET) -> symbols matching a name or ticker */
router.get("/search", async (req, res) => {
    if (!finnKey()) {
        return res.status(503).json({ message: "Finnhub API key is not configured." });
    }

    const q = String(req.query.q ?? "").trim();
    if (!q || q.length > 50) {
        return res.status(400).json({ message: "Provide a search term (up to 50 characters)." });
    }

    try {
        /* symbolSearch reads opts.exchange, so it needs an object even when empty */
        const { result = [] } = await callFinnhub("symbolSearch", q, {});
        res.status(200).json({
            data: result.slice(0, 20).map((match) => ({
                symbol: match.symbol,
                description: match.description,
                type: match.type
            }))
        });
    } catch (error) {
        console.error(error);
        res.status(502).json({ message: "Could not search Finnhub." });
    }
});

module.exports = router;
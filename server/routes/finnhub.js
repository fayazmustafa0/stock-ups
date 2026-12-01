const express = require("express");
const router = express.Router();


const finnhub = require('finnhub');
const finnhubClient = new finnhub.DefaultApi(process.env.FINNHUB_KEY)

/* Finnhub's free tier allows 60 calls/minute. Cache each quote briefly so a
   page full of visitors polling the ticker doesn't burn through the limit. */
const QUOTE_TTL_MS = 20 * 1000;
const quoteCache = new Map(); /* symbol -> { at, data } */

/* Tickers look like AAPL, BRK.B, RDS-A ... reject anything else */
const SYMBOL_PATTERN = /^[A-Z][A-Z0-9.-]{0,9}$/;


module.exports = router;

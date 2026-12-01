import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getQuotes } from "../../api";
import "./Ticker.css";

/* Seven symbols are fetched; CSS shows 3-7 of them depending on screen width */
const SYMBOLS = ["AAPL", "MSFT", "NVDA", "TSLA", "AMZN", "GOOGL", "META"];

const REFRESH_MS = 30 * 1000;
/* A quote whose last trade is older than this is treated as "last close" */
const FRESH_WINDOW_MS = 20 * 60 * 1000;

/* Historical snapshot shown only if the live API can't be reached at all */
const SAMPLE_QUOTES = [
    { symbol: "AAPL", price: 228.52, change: 1.84, changePercent: 0.81 },
    { symbol: "MSFT", price: 421.3, change: -2.15, changePercent: -0.51 },
    { symbol: "NVDA", price: 138.75, change: 2.6, changePercent: 1.91 },
    { symbol: "TSLA", price: 352.4, change: -6.8, changePercent: -1.89 },
    { symbol: "AMZN", price: 207.1, change: 0.95, changePercent: 0.46 },
    { symbol: "GOOGL", price: 176.85, change: -1.2, changePercent: -0.67 },
    { symbol: "META", price: 598.2, change: 4.35, changePercent: 0.73 }
];

const STATUS_TEXT = {
    loading: "Loading prices...",
    live: "Live prices",
    close: "Showing the last available prices",
    sample: "Sample prices. Live data is unavailable right now."
};

const priceFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const numberFormat = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const Ticker = () => {
    /* null until the first response, so we never flash fake numbers as real */
    const [quotes, setQuotes] = useState(null);
    const [status, setStatus] = useState("loading");

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            try {
                const data = await getQuotes(SYMBOLS);
                if (cancelled) return;

                /* Keep the display order stable regardless of response order */
                const bySymbol = Object.fromEntries(data.map((quote) => [quote.symbol, quote]));
                setQuotes(SYMBOLS.filter((symbol) => bySymbol[symbol]).map((symbol) => bySymbol[symbol]));

                const newestTrade = Math.max(...data.map((quote) => quote.timestamp)) * 1000;
                setStatus(Date.now() - newestTrade < FRESH_WINDOW_MS ? "live" : "close");
            } catch {
                if (cancelled) return;
                /* A failed refresh keeps whatever we already have; only fall back on first load */
                setQuotes((current) => current ?? SAMPLE_QUOTES);
                setStatus((current) => (current === "live" || current === "close" ? current : "sample"));
            }
        };

        load();
        const timer = setInterval(() => {
            if (!document.hidden) load();
        }, REFRESH_MS);

        return () => {
            cancelled = true;
            clearInterval(timer);
        };
    }, []);

    const items = quotes ?? SYMBOLS.map((symbol) => ({ symbol, pending: true }));

    return (
        <section className="ticker" aria-label="Market snapshot">
            <div className="container">
                <ul className="ticker-row">
                    {items.map((quote) => (
                        <li className="ticker-item" key={quote.symbol}>
                            <TickerCell quote={quote} />
                        </li>
                    ))}
                </ul>
                <p className="ticker-status" role="status">
                    <span className={`ticker-dot ticker-dot-${status}`} aria-hidden="true" />
                    {STATUS_TEXT[status]}
                </p>
            </div>
        </section>
    );
};

const TickerCell = ({ quote }) => {
    if (quote.pending) {
        return (
            <span className="ticker-link">
                <span className="ticker-symbol">{quote.symbol}</span>
                <span className="ticker-price">--</span>
                <span className="ticker-change flat">&nbsp;</span>
            </span>
        );
    }

    const direction = quote.change > 0 ? "up" : quote.change < 0 ? "down" : "flat";
    const arrow = { up: "\u25B2", down: "\u25BC", flat: "\u2013" }[direction];
    const amount = numberFormat.format(Math.abs(quote.change));
    const percent = numberFormat.format(Math.abs(quote.changePercent));
    const spoken = direction === "flat" ? "unchanged" : `${direction} ${amount} dollars, ${percent} percent`;

    return (
        <Link className="ticker-link" to={`/browse?q=${quote.symbol}`}>
            <span className="ticker-symbol">{quote.symbol}</span>
            <span className="ticker-price">{priceFormat.format(quote.price)}</span>
            <span className={`ticker-change ${direction}`}>
                <span className="sr-only">{spoken}</span>
                <span aria-hidden="true">
                    {arrow} {amount} ({percent}%)
                </span>
            </span>
        </Link>
    );
};

export default Ticker;

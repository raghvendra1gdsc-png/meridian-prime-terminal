/* ==========================================================

   Market Engine
========================================================== */

"use strict";

class MarketEngine {

    constructor() {

        this.symbols = new Map();

        this.ticks = new Map();

        this.candles = new Map();

        this.orderBooks = new Map();

        this.statistics = new Map();

        this.timeframes = [

            "1m",
            "5m",
            "15m",
            "1h",
            "4h",
            "1d"

        ];

        this.totalTicks = 0;

        this.initialize();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        eventBus.on(

            "market:update",

            tick => {

                this.processTick(tick);
                this.updateSession(tick.symbol, tick);

            }

        );

        logger.info(

            "Market Engine initialized"

        );

    }

    /* ======================================================
       REGISTER SYMBOL
    ====================================================== */

    registerSymbol(symbol) {

        if (this.symbols.has(symbol)) {

            return;

        }

        this.symbols.set(symbol, {

            symbol,

            lastPrice: null,

            volume: 0,

            high: null,

            low: null,

            open: null,

            close: null,

            updated: null

        });

    }

    /* ======================================================
       HAS SYMBOL
    ====================================================== */

    hasSymbol(symbol) {

        return this.symbols.has(symbol);

    }

    /* ======================================================
       GET SYMBOL
    ====================================================== */

    getSymbol(symbol) {

        return this.symbols.get(symbol);

    }

    /* ======================================================
       STATS
    ====================================================== */

    getStats() {

        return {

            symbols: this.symbols.size,

            ticks: this.totalTicks,

            candles: this.candles.size,

            orderBooks: this.orderBooks.size

        };

    }

    /* ==========================================================
       PROCESS TICK
    ========================================================== */

    processTick(tick) {

        if (!tick || !tick.symbol) {

            return;

        }

        if (!this.hasSymbol(tick.symbol)) {

            this.registerSymbol(tick.symbol);

        }

        const symbol = this.symbols.get(tick.symbol);

        symbol.lastPrice = tick.price;

        symbol.updated = Date.now();

        symbol.volume += tick.volume || 0;

        if (symbol.open === null) {

            symbol.open = tick.price;

        }

        symbol.close = tick.price;

        if (symbol.high === null || tick.price > symbol.high) {

            symbol.high = tick.price;

        }

        if (symbol.low === null || tick.price < symbol.low) {

            symbol.low = tick.price;

        }

        if (!this.ticks.has(tick.symbol)) {

            this.ticks.set(tick.symbol, []);

        }

        const history = this.ticks.get(tick.symbol);

        history.push({

            ...tick,

            timestamp: tick.timestamp || Date.now()

        });

        if (history.length > 5000) {

            history.shift();

        }

        this.totalTicks++;

        this.updateStatistics(tick);

        this.updateCandles(tick);

        eventBus.emit("engine:tick", tick);

    }

    /* ==========================================================
       UPDATE STATISTICS
    ========================================================== */

    updateStatistics(tick) {

        if (!this.statistics.has(tick.symbol)) {

            this.statistics.set(tick.symbol, {

                trades: 0,

                totalVolume: 0,

                lastTrade: null,

                averagePrice: 0

            });

        }

        const stats = this.statistics.get(tick.symbol);

        stats.trades++;

        stats.totalVolume += tick.volume || 0;

        stats.lastTrade = tick.timestamp || Date.now();

        const symbol = this.symbols.get(tick.symbol);

        const history = this.ticks.get(tick.symbol);

        if (history.length > 0) {

            const total = history.reduce(

                (sum, trade) => sum + trade.price,

                0

            );

            stats.averagePrice = total / history.length;

        }

    }

    /* ==========================================================
       TICK HISTORY
    ========================================================== */

    getTicks(symbol) {

        return this.ticks.get(symbol) || [];

    }

    /* ==========================================================
       LATEST TICK
    ========================================================== */

    getLastTick(symbol) {

        const ticks = this.getTicks(symbol);

        if (!ticks.length) {

            return null;

        }

        return ticks[ticks.length - 1];

    }

    /* ==========================================================
       CLEAR HISTORY
    ========================================================== */

    clearTicks(symbol) {

        if (symbol) {

            this.ticks.delete(symbol);

            return;

        }

        this.ticks.clear();

    }

    /* ==========================================================
       UPDATE CANDLES
    ========================================================== */

    updateCandles(tick) {

        this.timeframes.forEach(timeframe => {

            this.updateTimeframeCandle(tick, timeframe);

        });

    }

    /* ==========================================================
       TIMEFRAME CANDLE
    ========================================================== */

    updateTimeframeCandle(tick, timeframe) {

        const key = tick.symbol + ":" + timeframe;

        if (!this.candles.has(key)) {

            this.candles.set(key, []);

        }

        const candles = this.candles.get(key);

        const duration = this.getTimeframeDuration(timeframe);

        const now = tick.timestamp || Date.now();

        const bucket = Math.floor(now / duration) * duration;

        let candle = candles[candles.length - 1];

        if (!candle || candle.time !== bucket) {

            candle = {

                time: bucket,

                open: tick.price,

                high: tick.price,

                low: tick.price,

                close: tick.price,

                volume: tick.volume || 0,

                trades: 1

            };

            candles.push(candle);

            if (candles.length > 5000) {

                candles.shift();

            }

            return;

        }

        candle.high = Math.max(candle.high, tick.price);

        candle.low = Math.min(candle.low, tick.price);

        candle.close = tick.price;

        candle.volume += tick.volume || 0;

        candle.trades++;

    }

    /* ==========================================================
       TIMEFRAME
    ========================================================== */

    getTimeframeDuration(tf) {

        const map = {

            "1m": 60000,

            "5m": 300000,

            "15m": 900000,

            "30m": 1800000,

            "1h": 3600000,

            "4h": 14400000,

            "1d": 86400000

        };

        return map[tf] || 60000;

    }

    /* ==========================================================
       GET CANDLES
    ========================================================== */

    getCandles(symbol, timeframe = "1m") {

        return this.candles.get(symbol + ":" + timeframe) || [];

    }

    /* ==========================================================
       LATEST CANDLE
    ========================================================== */

    getLatestCandle(symbol, timeframe = "1m") {

        const candles = this.getCandles(symbol, timeframe);

        if (!candles.length) {

            return null;

        }

        return candles[candles.length - 1];

    }

    /* ==========================================================
       VWAP
    ========================================================== */

    calculateVWAP(symbol) {

        const ticks = this.getTicks(symbol);

        if (!ticks.length) {

            return null;

        }

        let volumePrice = 0;

        let totalVolume = 0;

        ticks.forEach(tick => {

            const volume = tick.volume || 0;

            volumePrice += tick.price * volume;

            totalVolume += volume;

        });

        return totalVolume === 0 ? null : volumePrice / totalVolume;

    }

    /* ==========================================================
       TWAP
    ========================================================== */

    calculateTWAP(symbol) {

        const ticks = this.getTicks(symbol);

        if (!ticks.length) {

            return null;

        }

        const total = ticks.reduce((sum, tick) => sum + tick.price, 0);

        return total / ticks.length;

    }

    /* ==========================================================
       SIMPLE MOVING AVERAGE
    ========================================================== */

    calculateSMA(symbol, period = 20) {

        const ticks = this.getTicks(symbol);

        if (ticks.length < period) {

            return null;

        }

        const slice = ticks.slice(-period);

        const total = slice.reduce((sum, tick) => sum + tick.price, 0);

        return total / period;

    }

    /* ==========================================================
       EXPONENTIAL MOVING AVERAGE
    ========================================================== */

    calculateEMA(symbol, period = 20) {

        const ticks = this.getTicks(symbol);

        if (ticks.length < period) {

            return null;

        }

        const multiplier = 2 / (period + 1);

        let ema = ticks[0].price;

        ticks.forEach(tick => {

            ema = (tick.price - ema) * multiplier + ema;

        });

        return ema;

    }

    /* ==========================================================
       ANALYTICS
    ========================================================== */

    getAnalytics(symbol) {

        return {

            price: this.getSymbol(symbol)?.lastPrice ?? null,

            vwap: this.calculateVWAP(symbol),

            twap: this.calculateTWAP(symbol),

            sma20: this.calculateSMA(symbol, 20),

            ema20: this.calculateEMA(symbol, 20),

            volume: this.getSymbol(symbol)?.volume ?? 0

        };

    }

    /* ==========================================================
       ORDER BOOK
    ========================================================== */

    updateOrderBook(symbol, book) {

        if (!symbol || !book) {

            return;

        }

        this.orderBooks.set(symbol, {

            bids: book.bids || [],

            asks: book.asks || [],

            timestamp: Date.now()

        });

    }

    /* ==========================================================
       GET ORDER BOOK
    ========================================================== */

    getOrderBook(symbol) {

        return this.orderBooks.get(symbol) || {

            bids: [],

            asks: []

        };

    }

    /* ==========================================================
       BEST BID
    ========================================================== */

    getBestBid(symbol) {

        const book = this.getOrderBook(symbol);

        if (!book.bids.length) {

            return null;

        }

        return book.bids[0];

    }

    /* ==========================================================
       BEST ASK
    ========================================================== */

    getBestAsk(symbol) {

        const book = this.getOrderBook(symbol);

        if (!book.asks.length) {

            return null;

        }

        return book.asks[0];

    }

    /* ==========================================================
       BID ASK SPREAD
    ========================================================== */

    getSpread(symbol) {

    
    const price = this.lastPrices[symbol];

    if (price == null) return null;

    const spreadPct = 0.0004 + Math.random() * 0.0003;
    const halfSpread = price * spreadPct / 2;

    return {
        bid: price - halfSpread,
        ask: price + halfSpread
    };
}

    /* ==========================================================
       MID PRICE
    ========================================================== */

    getMidPrice(symbol) {

        const bid = this.getBestBid(symbol);

        const ask = this.getBestAsk(symbol);

        if (!bid || !ask) {

            return null;

        }

        return (bid.price + ask.price) / 2;

    }

    /* ==========================================================
       TOTAL BID VOLUME
    ========================================================== */

    getBidVolume(symbol) {

        const book = this.getOrderBook(symbol);

        return book.bids.reduce((sum, level) => sum + (level.volume || 0), 0);

    }

    /* ==========================================================
       TOTAL ASK VOLUME
    ========================================================== */

    getAskVolume(symbol) {

        const book = this.getOrderBook(symbol);

        return book.asks.reduce((sum, level) => sum + (level.volume || 0), 0);

    }

    /* ==========================================================
       ORDER BOOK IMBALANCE
    ========================================================== */

    getOrderBookImbalance(symbol) {

        const bidVolume = this.getBidVolume(symbol);

        const askVolume = this.getAskVolume(symbol);

        const total = bidVolume + askVolume;

        if (total === 0) {

            return 0;

        }

        return (bidVolume - askVolume) / total;

    }

    /* ==========================================================
       MARKET DEPTH
    ========================================================== */

    getMarketDepth(symbol) {

        const book = this.getOrderBook(symbol);

        return {

            bidLevels: book.bids.length,

            askLevels: book.asks.length,

            totalBidVolume: this.getBidVolume(symbol),

            totalAskVolume: this.getAskVolume(symbol),

            imbalance: this.getOrderBookImbalance(symbol)

        };

    }

    /* ==========================================================
       MARKET SESSION
    ========================================================== */

    updateSession(symbol, tick) {

        const session = this.getSessionState(symbol);

        session.close = tick.price;

        session.volume += tick.volume || 0;

        session.lastTrade = tick.timestamp || Date.now();

        if (session.open === null) {

            session.open = tick.price;

        }

        session.high =

            session.high === null

                ? tick.price

                : Math.max(session.high, tick.price);

        session.low =

            session.low === null

                ? tick.price

                : Math.min(session.low, tick.price);

    }

    /* ==========================================================
       SESSION STATE
    ========================================================== */

    getSessionState(symbol) {

        if (!this.sessionState) {

            this.sessionState = new Map();

        }

        if (!this.sessionState.has(symbol)) {

            this.sessionState.set(symbol, {

                open: null,

                high: null,

                low: null,

                close: null,

                volume: 0,

                lastTrade: null

            });

        }

        return this.sessionState.get(symbol);

    }

    /* ==========================================================
       DAILY CHANGE
    ========================================================== */

    getDailyChange(symbol) {

        const session = this.getSessionState(symbol);

        if (session.open === null || session.close === null) {

            return null;

        }

        return session.close - session.open;

    }

    /* ==========================================================
       DAILY CHANGE %
    ========================================================== */

    getDailyChangePercent(symbol) {

        const session = this.getSessionState(symbol);

        if (session.open === null || session.open === 0) {

            return null;

        }

        return ((session.close - session.open) / session.open) * 100;

    }

    /* ==========================================================
       RESET SESSION
    ========================================================== */

    resetSession(symbol) {

        if (!this.sessionState) {

            return;

        }

        this.sessionState.delete(symbol);

    }

    /* ==========================================================
       SESSION SUMMARY
    ========================================================== */

    getSessionSummary(symbol) {

        const session = this.getSessionState(symbol);

        return {

            ...session,

            change: this.getDailyChange(symbol),

            changePercent: this.getDailyChangePercent(symbol)

        };

    }

}

/* ==========================================================
   EXPORTS
========================================================== */

window.MarketEngine = MarketEngine;
/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Market Data Service
========================================================== */

"use strict";

class MarketDataService {

    constructor() {

        this.subscribers = new Map();

        this.marketData = new Map();

        this.connected = false;

        this.socket = null;

        this.updateCount = 0;

        this.lastUpdate = null;

    }

    /* ======================================================
       CONNECT
    ====================================================== */

    connect(url) {

        if (this.connected) {

            return;

        }

        this.socket = new WebSocket(url);

        this.socket.onopen = () => {

            this.connected = true;

            logger.info("Market data connected.");

            eventBus.emit("market:connected");

        };

        this.socket.onclose = () => {

            this.connected = false;

            logger.warn("Market data disconnected.");

            eventBus.emit("market:disconnected");

        };

        this.socket.onerror = error => {

            logger.error("Market data error", error);

        };

        this.socket.onmessage = event => {

            this.processMessage(event.data);

        };

    }

    /* ======================================================
       DISCONNECT
    ====================================================== */

    disconnect() {

        if (this.socket) {

            this.socket.close();

        }

    }

    /* ======================================================
       PROCESS MESSAGE
    ====================================================== */

    processMessage(raw) {


    console.log("processMessage()", raw)

        let message;

        try {

            message = JSON.parse(raw);

        }

        catch {

            return;

        }

        if (!message.symbol) {

            return;

        }

        this.marketData.set(

            message.symbol,

            message

        );

        this.updateCount++;

        this.lastUpdate = Date.now();

        eventBus.emit(

            "market:update",

            message

        );

        this.notifySubscribers(

            message.symbol,

            message

        );

    }

    /* ======================================================
       SUBSCRIBE
    ====================================================== */

    subscribe(symbol, callback) {

        if (!this.subscribers.has(symbol)) {

            this.subscribers.set(

                symbol,

                new Set()

            );

        }

        this.subscribers

            .get(symbol)

            .add(callback);

    }

    /* ======================================================
       UNSUBSCRIBE
    ====================================================== */

    unsubscribe(symbol, callback) {

        if (!this.subscribers.has(symbol))

            return;

        this.subscribers

            .get(symbol)

            .delete(callback);

    }

    /* ======================================================
       NOTIFY
    ====================================================== */

    notifySubscribers(symbol, data) {

        if (!this.subscribers.has(symbol))

            return;

        this.subscribers

            .get(symbol)

            .forEach(callback => {

                try {

                    callback(data);

                }

                catch (error) {

                    logger.error(

                        "Subscriber failed",

                        error

                    );

                }

            });

    }

    /* ======================================================
       GET QUOTE
    ====================================================== */

    getQuote(symbol) {

        return this.marketData.get(symbol);

    }

    /* ======================================================
       ALL QUOTES
    ====================================================== */

    getAllQuotes() {

        return [...this.marketData.values()];

    }

    /* ======================================================
       CONNECTION
    ====================================================== */

    isConnected() {

        return this.connected;

    }

    /* ======================================================
       STATS
    ====================================================== */

    getStats() {

        return {

            connected: this.connected,

            symbols: this.marketData.size,

            updates: this.updateCount,

            lastUpdate: this.lastUpdate,

            subscribers:

                [...this.subscribers.values()]

                    .reduce(

                        (sum, set) =>

                            sum + set.size,

                        0

                    )

        };

    }

}

/* ==========================================================
   GLOBAL INSTANCE
========================================================== */



    const marketDataService = new MarketDataService() ;

window.MarketDataService =

    MarketDataService;

window.marketDataService =

    marketDataService;
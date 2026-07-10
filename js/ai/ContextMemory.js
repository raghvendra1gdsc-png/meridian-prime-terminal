/* ==========================================================
   JPMC PORTFOLIO TRACKER
   AI :: Context Memory
   Tracks current symbol, timeframe, and recent interactions
   so every AI module shares the same conversational context.
========================================================== */

"use strict";

class ContextMemory {

    constructor(options = {}) {

        this.storageKey = options.storageKey || "jp-ai-context";

        this.maxHistory = options.maxHistory || 25;

        this.symbol = options.symbol || null;

        this.timeframe = options.timeframe || "1D";

        this.watchlist = options.watchlist || [];

        this.history = [];

        this.facts = {};

        this.events = {};

        this.restore();

    }

    /* ==========================================
       EVENT EMITTER
    ========================================== */

    on(event, callback) {

        if (!this.events[event]) this.events[event] = [];

        this.events[event].push(callback);

    }

    off(event, callback) {

        if (!this.events[event]) return;

        this.events[event] =
            this.events[event].filter(fn => fn !== callback);

    }

    emit(event, payload = {}) {

        if (!this.events[event]) return;

        this.events[event].forEach(fn => fn(payload));

    }

    /* ==========================================
       SYMBOL / TIMEFRAME
    ========================================== */

    setSymbol(symbol) {

        if (!symbol) return;

        this.symbol = symbol.toUpperCase();

        this.emit("symbolChanged", { symbol: this.symbol });

        this.persist();

    }

    getSymbol() {

        return this.symbol;

    }

    setTimeframe(timeframe) {

        this.timeframe = timeframe;

        this.emit("timeframeChanged", { timeframe });

        this.persist();

    }

    getTimeframe() {

        return this.timeframe;

    }

    /* ==========================================
       WATCHLIST
    ========================================== */

    addToWatchlist(symbol) {

        symbol = symbol.toUpperCase();

        if (!this.watchlist.includes(symbol)) {

            this.watchlist.push(symbol);

            this.persist();

        }

    }

    removeFromWatchlist(symbol) {

        symbol = symbol.toUpperCase();

        this.watchlist =
            this.watchlist.filter(s => s !== symbol);

        this.persist();

    }

    getWatchlist() {

        return [...this.watchlist];

    }

    /* ==========================================
       ARBITRARY FACTS (short-term memory slots)
       e.g. lastRiskScore, lastStrategy, lastIntent
    ========================================== */

    remember(key, value) {

        this.facts[key] = value;

        this.persist();

    }

    recall(key, fallback = null) {

        return key in this.facts ? this.facts[key] : fallback;

    }

    forget(key) {

        delete this.facts[key];

        this.persist();

    }

    /* ==========================================
       INTERACTION HISTORY
    ========================================== */

    addInteraction(entry) {

        const record = {

            timestamp: Date.now(),

            input: entry.input || "",

            intent: entry.intent || "unknown",

            symbol: entry.symbol || this.symbol,

            response: entry.response || ""

        };

        this.history.push(record);

        if (this.history.length > this.maxHistory) {

            this.history.shift();

        }

        this.emit("historyUpdated", record);

        this.persist();

        return record;

    }

    getHistory(limit) {

        if (!limit) return [...this.history];

        return this.history.slice(-limit);

    }

    getLastInteraction() {

        return this.history[this.history.length - 1] || null;

    }

    clearHistory() {

        this.history = [];

        this.emit("historyCleared");

        this.persist();

    }

    /* ==========================================
       SNAPSHOT
    ========================================== */

    snapshot() {

        return {

            symbol: this.symbol,

            timeframe: this.timeframe,

            watchlist: this.getWatchlist(),

            facts: { ...this.facts },

            recent: this.getHistory(5)

        };

    }

    /* ==========================================
       PERSISTENCE
    ========================================== */

    persist() {

        try {

            const state = {

                symbol: this.symbol,

                timeframe: this.timeframe,

                watchlist: this.watchlist,

                facts: this.facts,

                history: this.history

            };

            localStorage.setItem(

                this.storageKey,

                JSON.stringify(state)

            );

        } catch (error) {

            console.warn("ContextMemory: unable to persist state.", error);

        }

    }

    restore() {

        try {

            const raw = localStorage.getItem(this.storageKey);

            if (!raw) return;

            const state = JSON.parse(raw);

            this.symbol = state.symbol || this.symbol;

            this.timeframe = state.timeframe || this.timeframe;

            this.watchlist = state.watchlist || this.watchlist;

            this.facts = state.facts || {};

            this.history = state.history || [];

        } catch (error) {

            console.warn("ContextMemory: unable to restore state.", error);

        }

    }

    reset() {

        this.symbol = null;

        this.timeframe = "1D";

        this.watchlist = [];

        this.facts = {};

        this.history = [];

        localStorage.removeItem(this.storageKey);

        this.emit("reset");

    }

}

/* ==========================================================
   EXPORTS
========================================================== */

window.ContextMemory = ContextMemory;
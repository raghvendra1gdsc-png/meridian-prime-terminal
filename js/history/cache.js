/* ==========================================================
   JPMC PORTFOLIO TRACKER
   History Cache

   Responsibilities
   - Cache historical data
   - TTL expiration
   - LRU eviction
   - Fast lookup
========================================================== */

"use strict";

class HistoryCache {

    constructor(options = {}) {

        this.maxEntries =
            options.maxEntries ?? 200;

        this.ttl =
            options.ttl ?? 5 * 60 * 1000;

        this.cache =
            new Map();

    }

    /* ======================================================
       INTERNAL
    ====================================================== */

    createKey(symbol, timeframe, extra = "") {

        return `${symbol}:${timeframe}:${extra}`;

    }

    isExpired(entry) {

        return Date.now() - entry.timestamp > this.ttl;

    }

    touch(key) {

        const value = this.cache.get(key);

        if (!value) {

            return;
        }

        this.cache.delete(key);

        this.cache.set(key, value);

    }

    evictIfNeeded() {

        while (this.cache.size > this.maxEntries) {

            const oldestKey =
                this.cache.keys().next().value;

            this.cache.delete(oldestKey);

        }

    }

    /* ======================================================
       CRUD
    ====================================================== */

    set(symbol, timeframe, data, extra = "") {

        const key =
            this.createKey(symbol, timeframe, extra);

        this.cache.set(key, {

            timestamp: Date.now(),

            data

        });

        this.evictIfNeeded();

        return true;

    }

    get(symbol, timeframe, extra = "") {

        const key =
            this.createKey(symbol, timeframe, extra);

        const entry =
            this.cache.get(key);

        if (!entry) {

            return null;

        }

        if (this.isExpired(entry)) {

            this.cache.delete(key);

            return null;

        }

        this.touch(key);

        return entry.data;

    }

    has(symbol, timeframe, extra = "") {

        return this.get(symbol, timeframe, extra) !== null;

    }

    delete(symbol, timeframe, extra = "") {

        return this.cache.delete(

            this.createKey(

                symbol,

                timeframe,

                extra

            )

        );

    }

    clear() {

        this.cache.clear();

    }

    /* ======================================================
       CLEANUP
    ====================================================== */

    cleanup() {

        for (const [key, value] of this.cache) {

            if (this.isExpired(value)) {

                this.cache.delete(key);

            }

        }

    }

    /* ======================================================
       INFO
    ====================================================== */

    size() {

        return this.cache.size;

    }

    keys() {

        return Array.from(

            this.cache.keys()

        );

    }

    stats() {

        return {

            entries: this.cache.size,

            maxEntries: this.maxEntries,

            ttl: this.ttl

        };

    }

}

window.HistoryCache = HistoryCache;
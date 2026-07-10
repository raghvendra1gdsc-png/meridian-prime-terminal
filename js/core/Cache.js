/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Institutional Cache Engine
========================================================== */

"use strict";

class Cache {

    constructor(options = {}) {

        this.store = new Map();

        this.defaultTTL = options.defaultTTL || 60000;

        this.maxEntries = options.maxEntries || 5000;

        this.stats = {

            hits: 0,

            misses: 0,

            evictions: 0,

            expired: 0

        };

        this.cleanupInterval =

            options.cleanupInterval || 30000;

        this.startCleanup();

    }

    /* ======================================================
       SET
    ====================================================== */

    set(key, value, ttl = this.defaultTTL) {

        if (this.store.size >= this.maxEntries) {

            this.evictOldest();

        }

        this.store.set(key, {

            value,

            created: Date.now(),

            expires: Date.now() + ttl,

            accessed: Date.now(),

            hits: 0

        });

    }

    /* ======================================================
       GET
    ====================================================== */

    get(key) {

        const item = this.store.get(key);

        if (!item) {

            this.stats.misses++;

            return null;

        }

        if (Date.now() > item.expires) {

            this.store.delete(key);

            this.stats.expired++;

            return null;

        }

        item.accessed = Date.now();

        item.hits++;

        this.stats.hits++;

        return item.value;

    }

    /* ======================================================
       HAS
    ====================================================== */

    has(key) {

        return this.get(key) !== null;

    }

    /* ======================================================
       DELETE
    ====================================================== */

    delete(key) {

        return this.store.delete(key);

    }

    /* ======================================================
       CLEAR
    ====================================================== */

    clear() {

        this.store.clear();

    }

    /* ======================================================
       SIZE
    ====================================================== */

    size() {

        return this.store.size;

    }

    /* ======================================================
       CLEANUP
    ====================================================== */

    cleanup() {

        const now = Date.now();

        for (const [key, value] of this.store) {

            if (value.expires <= now) {

                this.store.delete(key);

                this.stats.expired++;

            }

        }

    }

    startCleanup() {

        this.timer = setInterval(() => {

            this.cleanup();

        }, this.cleanupInterval);

    }

    stopCleanup() {

        clearInterval(this.timer);

    }

    /* ======================================================
       LRU EVICTION
    ====================================================== */

    evictOldest() {

        let oldestKey = null;

        let oldestAccess = Infinity;

        for (const [key, value] of this.store) {

            if (value.accessed < oldestAccess) {

                oldestAccess = value.accessed;

                oldestKey = key;

            }

        }

        if (oldestKey !== null) {

            this.store.delete(oldestKey);

            this.stats.evictions++;

        }

    }

    /* ======================================================
       PROMISE CACHE
    ====================================================== */

    async remember(key, loader, ttl = this.defaultTTL) {

        const cached = this.get(key);

        if (cached !== null) {

            return cached;

        }

        const value = await loader();

        this.set(key, value, ttl);

        return value;

    }

    /* ======================================================
       KEYS
    ====================================================== */

    keys() {

        return [...this.store.keys()];

    }

    values() {

        return [...this.store.values()].map(v => v.value);

    }

    /* ======================================================
       STATS
    ====================================================== */

    getStats() {

        return {

            ...this.stats,

            entries: this.store.size,

            hitRate:

                this.stats.hits +

                this.stats.misses === 0

                    ? 0

                    : this.stats.hits /

                      (

                          this.stats.hits +

                          this.stats.misses

                      )

        };

    }

}

/* ==========================================================
   GLOBAL CACHE
========================================================== */

const cache = new Cache();

window.Cache = Cache;
window.cache = cache;
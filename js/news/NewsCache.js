/* ==========================================================
   JPMC PORTFOLIO TRACKER
   News Cache
========================================================== */

"use strict";

class NewsCache {

    constructor(ttl = 300000) {

        this.cache = new Map();

        this.ttl = ttl;

    }

    /* ======================================================
       SET
    ====================================================== */

    set(key, value) {

        this.cache.set(key, {

            value,

            timestamp: Date.now()

        });

    }

    /* ======================================================
       GET
    ====================================================== */

    get(key) {

        const item = this.cache.get(key);

        if (!item) {

            return null;

        }

        if (this.isExpired(item)) {

            this.cache.delete(key);

            return null;

        }

        return item.value;

    }

    /* ======================================================
       HAS
    ====================================================== */

    has(key) {

        return this.get(key) !== null;

    }

    /* ======================================================
       REMOVE
    ====================================================== */

    remove(key) {

        this.cache.delete(key);

    }

    /* ======================================================
       CLEAR
    ====================================================== */

    clear() {

        this.cache.clear();

    }

    /* ======================================================
       CLEANUP
    ====================================================== */

    cleanup() {

        for (const [key, value] of this.cache.entries()) {

            if (this.isExpired(value)) {

                this.cache.delete(key);

            }

        }

    }

    /* ======================================================
       EXPIRED
    ====================================================== */

    isExpired(item) {

        return (

            Date.now() - item.timestamp >

            this.ttl

        );

    }

    /* ======================================================
       SIZE
    ====================================================== */

    size() {

        return this.cache.size;

    }

    /* ======================================================
       KEYS
    ====================================================== */

    keys() {

        return [...this.cache.keys()];

    }

    /* ======================================================
       VALUES
    ====================================================== */

    values() {

        const values = [];

        for (const item of this.cache.values()) {

            if (!this.isExpired(item)) {

                values.push(item.value);

            }

        }

        return values;

    }

}

window.NewsCache = NewsCache;
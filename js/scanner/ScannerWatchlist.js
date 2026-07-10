/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Scanner Watchlist
========================================================== */

"use strict";

class ScannerWatchlist {

    constructor({

        id = crypto.randomUUID(),

        name = "Default Watchlist",

        description = "",

        symbols = [],

        metadata = {}

    } = {}) {

        this.id = id;

        this.name = name;

        this.description = description;

        this.symbols = [...new Set(symbols)];

        this.metadata = metadata;

        this.createdAt = Date.now();

        this.updatedAt = this.createdAt;

    }

    /* ======================================================
       SYMBOLS
    ====================================================== */

    add(symbol) {

        symbol = symbol.toUpperCase();

        if (

            !this.symbols.includes(symbol)

        ) {

            this.symbols.push(symbol);

            this.updatedAt = Date.now();

            return true;

        }

        return false;

    }

    remove(symbol) {

        symbol = symbol.toUpperCase();

        const index =

            this.symbols.indexOf(symbol);

        if (index === -1) {

            return false;

        }

        this.symbols.splice(index, 1);

        this.updatedAt = Date.now();

        return true;

    }

    contains(symbol) {

        return this.symbols.includes(

            symbol.toUpperCase()

        );

    }

    clear() {

        this.symbols = [];

        this.updatedAt = Date.now();

    }

    replace(symbols = []) {

        this.symbols =

            [...new Set(

                symbols.map(

                    s =>

                        s.toUpperCase()

                )

            )];

        this.updatedAt = Date.now();

    }

    /* ======================================================
       SORT
    ====================================================== */

    sort() {

        this.symbols.sort();

        this.updatedAt = Date.now();

    }

    /* ======================================================
       MERGE
    ====================================================== */

    merge(otherWatchlist) {

        this.symbols =

            [...new Set([

                ...this.symbols,

                ...otherWatchlist.symbols

            ])];

        this.updatedAt = Date.now();

    }

    /* ======================================================
       METADATA
    ====================================================== */

    rename(name) {

        this.name = name;

        this.updatedAt = Date.now();

    }

    setDescription(description) {

        this.description = description;

        this.updatedAt = Date.now();

    }

    /* ======================================================
       INFO
    ====================================================== */

    size() {

        return this.symbols.length;

    }

    isEmpty() {

        return this.symbols.length === 0;

    }

    getSymbols() {

        return [...this.symbols];

    }

    /* ======================================================
       EXPORT
    ====================================================== */

    toJSON() {

        return {

            id: this.id,

            name: this.name,

            description: this.description,

            symbols: [...this.symbols],

            metadata: this.metadata,

            createdAt: this.createdAt,

            updatedAt: this.updatedAt

        };

    }

}

window.ScannerWatchlist = ScannerWatchlist;
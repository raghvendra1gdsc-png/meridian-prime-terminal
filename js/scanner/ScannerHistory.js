/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Scanner History
========================================================== */

"use strict";

class ScannerHistory {

    constructor(maxEntries = 1000) {

        this.maxEntries = maxEntries;

        this.entries = [];

    }

    /* ======================================================
       ADD ENTRY
    ====================================================== */

    add(scan) {

        if (!scan) {

            return false;

        }

        this.entries.unshift({

            id: crypto.randomUUID(),

            timestamp: Date.now(),

            ...scan

        });

        if (

            this.entries.length >

            this.maxEntries

        ) {

            this.entries.pop();

        }

        return true;

    }

    /* ======================================================
       GET ALL
    ====================================================== */

    getAll() {

        return [...this.entries];

    }

    /* ======================================================
       GET BY ID
    ====================================================== */

    get(id) {

        return this.entries.find(

            entry => entry.id === id

        );

    }

    /* ======================================================
       SEARCH
    ====================================================== */

    search(keyword) {

        const text =

            keyword.toLowerCase();

        return this.entries.filter(

            entry =>

                JSON.stringify(entry)

                .toLowerCase()

                .includes(text)

        );

    }

    /* ======================================================
       FILTER BY SYMBOL
    ====================================================== */

    bySymbol(symbol) {

        return this.entries.filter(

            entry =>

                entry.symbol === symbol

        );

    }

    /* ======================================================
       FILTER BY RULE
    ====================================================== */

    byRule(ruleId) {

        return this.entries.filter(

            entry =>

                entry.ruleId === ruleId

        );

    }

    /* ======================================================
       DATE RANGE
    ====================================================== */

    between(start, end) {

        return this.entries.filter(

            entry =>

                entry.timestamp >= start &&

                entry.timestamp <= end

        );

    }

    /* ======================================================
       REMOVE
    ====================================================== */

    remove(id) {

        const index =

            this.entries.findIndex(

                entry =>

                    entry.id === id

            );

        if (index === -1) {

            return false;

        }

        this.entries.splice(index, 1);

        return true;

    }

    /* ======================================================
       CLEAR
    ====================================================== */

    clear() {

        this.entries = [];

    }

    /* ======================================================
       COUNT
    ====================================================== */

    count() {

        return this.entries.length;

    }

    /* ======================================================
       EXPORT
    ====================================================== */

    export() {

        return JSON.stringify(

            this.entries,

            null,

            2

        );

    }

    /* ======================================================
       IMPORT
    ====================================================== */

    import(json) {

        try {

            const data =

                JSON.parse(json);

            if (

                Array.isArray(data)

            ) {

                this.entries = data;

                return true;

            }

        }

        catch {

            return false;

        }

        return false;

    }

}

window.ScannerHistory = ScannerHistory;
/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Candle Store

   Responsibilities
   - Store OHLCV candles
   - Fast lookup
   - Range queries
   - Symbol management
   - Timeframe support
========================================================== */

"use strict";

class CandleStore {

    constructor() {

        this.store = new Map();

    }

    /* ======================================================
       INTERNAL
    ====================================================== */

    getKey(symbol, timeframe) {

        return `${symbol}:${timeframe}`;

    }

    ensureSeries(symbol, timeframe) {

        const key = this.getKey(symbol, timeframe);

        if (!this.store.has(key)) {

            this.store.set(key, []);

        }

        return this.store.get(key);

    }

    /* ======================================================
       INSERT
    ====================================================== */

    add(symbol, timeframe, candle) {

        if (!candle || candle.time === undefined) {

            return false;

        }

        const series =
            this.ensureSeries(symbol, timeframe);

        const last =
            series[series.length - 1];

        if (last && last.time === candle.time) {

            series[series.length - 1] = candle;

            return true;

        }

        series.push(candle);

        return true;

    }

    addMany(symbol, timeframe, candles = []) {

        candles.forEach(candle =>

            this.add(

                symbol,

                timeframe,

                candle

            )

        );

    }

    /* ======================================================
       ACCESS
    ====================================================== */

    get(symbol, timeframe) {

        return [

            ...this.ensureSeries(

                symbol,

                timeframe

            )

        ];

    }

    getLast(symbol, timeframe) {

        const series =

            this.ensureSeries(

                symbol,

                timeframe

            );

        return series.length

            ? series[series.length - 1]

            : null;

    }

    getByIndex(symbol, timeframe, index) {

        const series =

            this.ensureSeries(

                symbol,

                timeframe

            );

        return series[index] ?? null;

    }

    getRange(symbol, timeframe, start, end) {

        const series =

            this.ensureSeries(

                symbol,

                timeframe

            );

        return series.filter(candle =>

            candle.time >= start &&

            candle.time <= end

        );

    }

    /* ======================================================
       UPDATE
    ====================================================== */

    updateLast(symbol, timeframe, data = {}) {

        const series =

            this.ensureSeries(

                symbol,

                timeframe

            );

        if (!series.length) {

            return false;

        }

        Object.assign(

            series[series.length - 1],

            data

        );

        return true;

    }

    /* ======================================================
       REMOVE
    ====================================================== */

    remove(symbol, timeframe) {

        return this.store.delete(

            this.getKey(

                symbol,

                timeframe

            )

        );

    }

    clear() {

        this.store.clear();

    }

    /* ======================================================
       INFO
    ====================================================== */

    size(symbol, timeframe) {

        return this.ensureSeries(

            symbol,

            timeframe

        ).length;

    }

    symbols() {

        return Array.from(

            this.store.keys()

        );

    }

    has(symbol, timeframe) {

        return this.store.has(

            this.getKey(

                symbol,

                timeframe

            )

        );

    }

    /* ======================================================
       EXPORT
    ====================================================== */

    toJSON() {

        return JSON.stringify(

            Object.fromEntries(

                this.store

            )

        );

    }

    fromJSON(json) {

        try {

            const data =

                JSON.parse(json);

            this.store =

                new Map(

                    Object.entries(data)

                );

        }

        catch (error) {

            console.error(

                "Invalid candle store.",

                error

            );

        }

    }

}

window.CandleStore = CandleStore;
/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Volume Weighted Average Price (VWAP)
========================================================== */

"use strict";

class VWAP {

    constructor(options = {}) {

        this.priceSource = options.priceSource ?? "typical";

        this.name = "VWAP";

    }

    /* ======================================================
       CALCULATE
    ====================================================== */

    calculate(candles = []) {

        if (!Array.isArray(candles)) {

            throw new TypeError(

                "Candles must be an array."

            );

        }

        if (candles.length === 0) {

            return [];

        }

        const result = [];

        let cumulativePV = 0;

        let cumulativeVolume = 0;

        for (

            const candle of candles

        ) {

            const price =

                this.getPrice(

                    candle

                );

            const volume =

                Number(

                    candle.volume ?? 0

                );

            cumulativePV +=

                price * volume;

            cumulativeVolume +=

                volume;

            result.push(

                cumulativeVolume === 0

                    ? null

                    : cumulativePV /

                      cumulativeVolume

            );

        }

        return result;

    }

    /* ======================================================
       STREAMING UPDATE
    ====================================================== */

    update(state, candle) {

        const price =

            this.getPrice(

                candle

            );

        const volume =

            Number(

                candle.volume ?? 0

            );

        state.cumulativePV +=

            price * volume;

        state.cumulativeVolume +=

            volume;

        return {

            cumulativePV:

                state.cumulativePV,

            cumulativeVolume:

                state.cumulativeVolume,

            value:

                state.cumulativeVolume === 0

                    ? null

                    : state.cumulativePV /

                      state.cumulativeVolume

        };

    }

    /* ======================================================
       RESET SESSION
    ====================================================== */

    createState() {

        return {

            cumulativePV: 0,

            cumulativeVolume: 0

        };

    }

    /* ======================================================
       PRICE SOURCE
    ====================================================== */

    getPrice(candle) {

        switch (

            this.priceSource

        ) {

            case "open":

                return candle.open;

            case "high":

                return candle.high;

            case "low":

                return candle.low;

            case "close":

                return candle.close;

            case "hl2":

                return (

                    candle.high +

                    candle.low

                ) / 2;

            case "hlc3":

                return (

                    candle.high +

                    candle.low +

                    candle.close

                ) / 3;

            case "ohlc4":

                return (

                    candle.open +

                    candle.high +

                    candle.low +

                    candle.close

                ) / 4;

            case "typical":

            default:

                return (

                    candle.high +

                    candle.low +

                    candle.close

                ) / 3;

        }

    }

    /* ======================================================
       CONFIGURATION
    ====================================================== */

    setPriceSource(source) {

        this.priceSource = source;

    }

    getConfig() {

        return {

            name:

                this.name,

            priceSource:

                this.priceSource

        };

    }

}

window.VWAP = VWAP;
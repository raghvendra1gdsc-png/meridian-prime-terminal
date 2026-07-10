/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Technical Indicators Engine
========================================================== */

"use strict";

/* ==========================================
   EMA CALCULATION
========================================== */

function calculateEMA(data, period) {

    if (!Array.isArray(data) || data.length < period) {
        return [];
    }

    const multiplier = 2 / (period + 1);

    const ema = [];

    let sum = 0;

    for (let i = 0; i < period; i++) {
        sum += data[i].close;
    }

    let previousEMA = sum / period;

    ema.push({
        time: data[period - 1].time,
        value: Number(previousEMA.toFixed(2))
    });

    for (let i = period; i < data.length; i++) {

        previousEMA =
            ((data[i].close - previousEMA) * multiplier) + previousEMA;

        ema.push({

            time: data[i].time,

            value: Number(previousEMA.toFixed(2))

        });

    }

    return ema;

}

/* ==========================================
   SMA
========================================== */

function calculateSMA(data, period) {

    const sma = [];

    if (!Array.isArray(data) || data.length < period) {
        return sma;
    }

    for (let i = period - 1; i < data.length; i++) {

        let total = 0;

        for (let j = i - period + 1; j <= i; j++) {

            total += data[j].close;

        }

        sma.push({

            time: data[i].time,

            value: Number((total / period).toFixed(2))

        });

    }

    return sma;

}

/* ==========================================
   PLACEHOLDERS
========================================== */

function calculateRSI() {

    console.log("RSI Coming Soon");

}

function calculateMACD() {

    console.log("MACD Coming Soon");

}

function calculateVWAP() {

    console.log("VWAP Coming Soon");

}

/* ==========================================
   EXPORT
========================================== */

window.calculateEMA = calculateEMA;
window.calculateSMA = calculateSMA;
window.calculateRSI = calculateRSI;
window.calculateMACD = calculateMACD;
window.calculateVWAP = calculateVWAP;
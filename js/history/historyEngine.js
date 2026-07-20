"use strict";

class HistoryEngine {

    constructor() {
        this.candles = {};
        this.maxHistory = 5000;
    }

    async initialize() {
        return true;
    }

    addCandle(symbol, candle) {

        if (!this.candles[symbol]) {
            this.candles[symbol] = [];
        }

        this.candles[symbol].push(candle);

        if (this.candles[symbol].length > this.maxHistory) {
            this.candles[symbol].shift();
        }
    }

    getHistory(symbol) {
        return this.candles[symbol] || [];
    }

    latestCandle(symbol) {
        const history = this.getHistory(symbol);
        return history.length ? history[history.length - 1] : null;
    }

    clearHistory(symbol) {
        this.candles[symbol] = [];
    }

}

window.HistoryEngine = HistoryEngine;
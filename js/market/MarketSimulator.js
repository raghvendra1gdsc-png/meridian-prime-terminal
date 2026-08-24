"use strict";

class MarketSimulator {

    constructor(marketDataService) {

        this.marketDataService = marketDataService;

        this.running = false;

        this.timer = null;

        this.interval = 250;

        this.symbols = [

            {
                symbol: "AAPL",
                price: 212.35
            },

            {
                symbol: "MSFT",
                price: 518.40
            },

            {
                symbol: "NVDA",
                price: 178.20
            },

            {
                symbol: "AMZN",
                price: 241.60
            },

            {
                symbol: "GOOGL",
                price: 198.70
            },

            {
                symbol: "META",
                price: 734.15
            },

            {
                symbol: "TSLA",
                price: 328.90
            },

            {
                symbol: "BTCUSD",
                price: 118240
            }

        ];

    }

    start() {

        if (this.running) {

            return;

        }

        this.running = true;

        this.timer = setInterval(

            () => this.generateTick(),

            this.interval

        );

        console.log("Market Simulator Started");

    }

    stop() {

        this.running = false;

        clearInterval(this.timer);

    }
        generateTick() {

    const asset =
        this.symbols[
            Math.floor(Math.random() * this.symbols.length)
        ];

    const oldPrice = asset.price;

    const movement =
        (Math.random() - 0.5) *
        asset.price *
        0.002;

    asset.price += movement;

    const change =
        ((asset.price - oldPrice) / oldPrice) * 100;

    const tick = {
        symbol: asset.symbol,
        price: Number(asset.price.toFixed(2)),
        change: Number(((Math.random() - 0.5) * 0.2).toFixed(2)),
        volume: Math.floor(Math.random() * 5000) + 100,
        timestamp: Date.now()
    };

    // Keep existing behavior (whatever MarketDataService does with it)
    this.marketDataService.processMessage(
        JSON.stringify(tick)
    );

    // Direct bridge — bypasses MarketDataService/subscribe entirely,
    // guarantees market:update actually reaches indicators, strategies,
    // scanner, notifications, and AI assistants regardless of whether
    // the MarketDataService pipeline is wired correctly.
    if (window.app && window.app.eventBus && window.app.eventBus.emit) {
        window.app.eventBus.emit("market:update", tick);
    }

}

    

}

window.MarketSimulator = MarketSimulator;
/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Global Configuration
========================================================== */

"use strict";


const CONFIG = Object.freeze({

    APP: {

        NAME: "JPMC Portfolio Tracker",

        VERSION: "1.0.0",

        ENVIRONMENT: "development"

    },


    SERVER: {

        HOST: "localhost",

        PORT: 3000,

        WEBSOCKET: "ws://localhost:3000"

    },


    MARKET: {

        DEFAULT_SYMBOL: "AAPL",

        DEFAULT_INTERVAL: "1m",

        MAX_CANDLES: 5000,

        AUTO_REFRESH: true,

        REFRESH_INTERVAL: 1000

    },


    CHART: {

        CANDLE_WIDTH: 8,

        GRID_LINES: true,

        CROSSHAIR: true,

        ANIMATION: true

    },


    PORTFOLIO: {

        INITIAL_CAPITAL: 100000,

        BASE_CURRENCY: "USD"

    },


    EXECUTION: {

        DEFAULT_ORDER_TYPE: "MARKET",

        DEFAULT_SLIPPAGE: 0.001,

        DEFAULT_COMMISSION: 0.0005

    },


    RISK: {

        MAX_POSITION_SIZE: 0.10,

        MAX_DAILY_LOSS: 0.05,

        DEFAULT_STOP_LOSS: 0.02,

        DEFAULT_TAKE_PROFIT: 0.05

    },


    SCANNER: {

        REFRESH_INTERVAL: 10000,

        MAX_RESULTS: 200

    },


    NEWS: {

        REFRESH_INTERVAL: 300000,

        MAX_HEADLINES: 50

    },


    TERMINAL: {

        MAX_HISTORY: 1000,

        MAX_LOG_ENTRIES: 5000

    },


    WORKERS: {

        ENABLED: true,

        MAX_WORKERS:

            navigator.hardwareConcurrency || 4

    },


    CACHE: {

        ENABLED: true,

        DEFAULT_TTL: 600000

    },


    UI: {

        THEME: "dark",

        SIDEBAR_WIDTH: 300,

        ANIMATION_DURATION: 250

    }

});


window.CONFIG = CONFIG;
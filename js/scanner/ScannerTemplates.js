/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Scanner Templates
========================================================== */

"use strict";

class ScannerTemplates {

    constructor() {

        this.templates = new Map();

        this.loadDefaults();

    }

    /* ======================================================
       DEFAULT TEMPLATES
    ====================================================== */

    loadDefaults() {

        this.add({

            id: "oversold",

            name: "RSI Oversold",

            description: "RSI below 30",

            conditions: [

                {

                    field: "rsi",

                    operator: "<",

                    value: 30

                }

            ]

        });

        this.add({

            id: "overbought",

            name: "RSI Overbought",

            description: "RSI above 70",

            conditions: [

                {

                    field: "rsi",

                    operator: ">",

                    value: 70

                }

            ]

        });

        this.add({

            id: "bullish-macd",

            name: "MACD Bullish Cross",

            description: "MACD crosses above Signal",

            conditions: [

                {

                    field: "macd",

                    operator: "crossAbove",

                    value: "signal"

                }

            ]

        });

        this.add({

            id: "bearish-macd",

            name: "MACD Bearish Cross",

            description: "MACD crosses below Signal",

            conditions: [

                {

                    field: "macd",

                    operator: "crossBelow",

                    value: "signal"

                }

            ]

        });

        this.add({

            id: "high-volume",

            name: "High Volume",

            description: "Volume greater than 2M",

            conditions: [

                {

                    field: "volume",

                    operator: ">",

                    value: 2000000

                }

            ]

        });

        this.add({

            id: "gap-up",

            name: "Gap Up",

            description: "Gap greater than 3%",

            conditions: [

                {

                    field: "gap",

                    operator: ">",

                    value: 3

                }

            ]

        });

        this.add({

            id: "breakout",

            name: "52 Week Breakout",

            description: "Price above 52-week high",

            conditions: [

                {

                    field: "price",

                    operator: ">",

                    value: "high52"

                }

            ]

        });

    }

    /* ======================================================
       ADD
    ====================================================== */

    add(template) {

        this.templates.set(

            template.id,

            template

        );

    }

    /* ======================================================
       REMOVE
    ====================================================== */

    remove(id) {

        return this.templates.delete(id);

    }

    /* ======================================================
       GET
    ====================================================== */

    get(id) {

        return this.templates.get(id);

    }

    /* ======================================================
       LIST
    ====================================================== */

    getAll() {

        return [

            ...this.templates.values()

        ];

    }

    /* ======================================================
       EXISTS
    ====================================================== */

    has(id) {

        return this.templates.has(id);

    }

    /* ======================================================
       COUNT
    ====================================================== */

    count() {

        return this.templates.size;

    }

    /* ======================================================
       EXPORT
    ====================================================== */

    toJSON() {

        return JSON.stringify(

            this.getAll(),

            null,

            2

        );

    }

}

window.ScannerTemplates = ScannerTemplates;
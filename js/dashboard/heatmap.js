/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Market Heatmap

   Handles:
   - Market heatmap data
   - Color classification
   - Symbol updates
========================================================== */

"use strict";

class Heatmap {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.marketEngine =
            options.marketEngine ??
            null;

        this.symbols = new Map();

        this.thresholds = {

            strongBull: 3,

            bull: 1,

            neutral: -1,

            bear: -3

        };

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.registerEvents();

        this.refresh();

        return this;

    }

    /* ======================================================
       REFRESH
    ====================================================== */

    refresh() {

        if (

            this.marketEngine &&

            typeof this.marketEngine.getAllSymbols === "function"

        ) {

            const symbols =

                this.marketEngine.getAllSymbols();

            symbols.forEach(symbol => {

                this.updateSymbol(symbol);

            });

        }

        this.emit(

            "heatmap:updated",

            this.getAll()

        );

    }

    /* ======================================================
       UPDATE SYMBOL
    ====================================================== */

    updateSymbol(symbol) {

        const data =

            this.marketEngine?.getQuote?.(

                symbol

            );

        if (!data) {

            return;

        }

        this.symbols.set(symbol, {

            symbol,

            price:

                data.price ?? 0,

            change:

                data.change ?? 0,

            volume:

                data.volume ?? 0,

            color:

                this.getColor(

                    data.change ?? 0

                )

        });

    }

    /* ======================================================
       COLOR LOGIC
    ====================================================== */

    getColor(change) {

        if (

            change >= this.thresholds.strongBull

        ) {

            return "darkgreen";

        }

        if (

            change >= this.thresholds.bull

        ) {

            return "green";

        }

        if (

            change > this.thresholds.neutral

        ) {

            return "gray";

        }

        if (

            change > this.thresholds.bear

        ) {

            return "red";

        }

        return "darkred";

    }

    /* ======================================================
       DATA
    ====================================================== */

    get(symbol) {

        return (

            this.symbols.get(symbol)

            ??

            null

        );

    }

    getAll() {

        return Array.from(

            this.symbols.values()

        );

    }

    clear() {

        this.symbols.clear();

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    registerEvents() {

        if (

            !this.eventBus?.on

        ) {

            return;

        }

        this.eventBus.on(

            "market:update",

            ({ symbol }) => {

                if (symbol) {

                    this.updateSymbol(symbol);

                }

            }

        );

        this.eventBus.on(

            "heatmap:refresh",

            () => this.refresh()

        );

    }

    emit(event, payload) {

        this.eventBus?.emit?.(

            event,

            payload

        );

    }

    /* ======================================================
       STATUS
    ====================================================== */

    status() {

        return {

            symbols:

                this.symbols.size

        };

    }

}

window.Heatmap = Heatmap;
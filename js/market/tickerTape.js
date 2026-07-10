/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Market Ticker Tape

   Responsibilities
   - Live scrolling ticker
   - Price updates
   - Color coded gain/loss
   - EventBus integration
   - Add/Remove symbols
========================================================== */

"use strict";

class TickerTape {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.container =
            options.container ??
            null;

        this.element = null;

        this.track = null;

        this.symbols = new Map();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize(container = null) {

        if (container) {

            this.container = container;

        }

        if (!this.element) {

            this.render();

        }

        if (

            this.container &&

            !this.container.contains(this.element)

        ) {

            this.container.appendChild(this.element);

        }

        this.registerEvents();

        return this;

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render() {

        this.element =
            document.createElement("div");

        this.element.className =
            "ticker-tape";

        this.track =
            document.createElement("div");

        this.track.className =
            "ticker-track";

        this.element.appendChild(this.track);

        return this.element;

    }

    /* ======================================================
       SYMBOLS
    ====================================================== */

    addSymbol(symbol, price = 0, change = 0) {

        if (this.symbols.has(symbol)) {

            this.updateSymbol(

                symbol,

                price,

                change

            );

            return;

        }

        const item =
            document.createElement("div");

        item.className =
            "ticker-item";

        item.dataset.symbol =
            symbol;

        this.track.appendChild(item);

        this.symbols.set(symbol, {

            symbol,

            price,

            change,

            element: item

        });

        this.renderSymbol(symbol);

    }

    updateSymbol(symbol, price, change) {

        const data =
            this.symbols.get(symbol);

        if (!data) {

            this.addSymbol(

                symbol,

                price,

                change

            );

            return;

        }

        data.price = price;

        data.change = change;

        this.renderSymbol(symbol);

    }

    removeSymbol(symbol) {

        const data =
            this.symbols.get(symbol);

        if (!data) {

            return;

        }

        data.element.remove();

        this.symbols.delete(symbol);

    }

    renderSymbol(symbol) {

        const data =
            this.symbols.get(symbol);

        if (!data) {

            return;

        }

        const direction =

            data.change >= 0

                ? "▲"

                : "▼";

        data.element.className =
            `ticker-item ${
                data.change >= 0
                    ? "positive"
                    : "negative"
            }`;

        data.element.innerHTML = `
            <span class="ticker-symbol">${data.symbol}</span>
            <span class="ticker-price">${Number(data.price).toFixed(2)}</span>
            <span class="ticker-change">
                ${direction}
                ${Number(data.change).toFixed(2)}%
            </span>
        `;

    }

    /* ======================================================
       DATA
    ====================================================== */

    clear() {

        this.symbols.clear();

        if (this.track) {

            this.track.innerHTML = "";

        }

    }

    getSymbols() {

        return Array.from(

            this.symbols.values()

        );

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    registerEvents() {

        if (!this.eventBus?.on) {

            return;

        }

        this.eventBus.on(

            "market:update",

            tick => {

                if (!tick) {

                    return;

                }

                this.updateSymbol(

                    tick.symbol,

                    tick.price,

                    tick.changePercent ??

                    tick.change ??

                    0

                );

            }

        );

        this.eventBus.on(

            "ticker:add",

            tick => {

                this.addSymbol(

                    tick.symbol,

                    tick.price,

                    tick.change ??

                    0

                );

            }

        );

        this.eventBus.on(

            "ticker:remove",

            symbol =>

                this.removeSymbol(symbol)

        );

        this.eventBus.on(

            "ticker:clear",

            () => this.clear()

        );

    }

    /* ======================================================
       DESTROY
    ====================================================== */

    destroy() {

        this.clear();

        this.element?.remove();

        this.element = null;

        this.track = null;

    }

}

window.TickerTape = TickerTape;
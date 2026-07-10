/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Status Bar Widget

   Features
   - Connection status
   - Market status
   - Clock
   - User
   - Latency
   - Custom status items
========================================================== */

"use strict";

class StatusBar {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.element = null;

        this.items = new Map();

        this.timer = null;

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize(container = document.body) {

        if (!this.element) {

            this.render();

        }

        container.appendChild(this.element);

        this.startClock();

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
            "status-bar";

        this.addItem("connection", "● Connected");
        this.addItem("market", "Market Closed");
        this.addItem("latency", "0 ms");
        this.addItem("user", "Guest");
        this.addItem("clock", "--:--:--");

        return this.element;

    }

    /* ======================================================
       ITEMS
    ====================================================== */

    addItem(id, value = "") {

        const item =
            document.createElement("div");

        item.className =
            "status-item";

        item.dataset.id = id;

        item.textContent = value;

        this.items.set(id, item);

        this.element.appendChild(item);

        return item;

    }

    update(id, value) {

        const item =
            this.items.get(id);

        if (item) {

            item.textContent = value;

        }

    }

    get(id) {

        return this.items.get(id);

    }

    /* ======================================================
       CONNECTION
    ====================================================== */

    setConnection(connected) {

        this.update(

            "connection",

            connected

                ? "● Connected"

                : "● Disconnected"

        );

    }

    /* ======================================================
       MARKET
    ====================================================== */

    setMarketStatus(open) {

        this.update(

            "market",

            open

                ? "Market Open"

                : "Market Closed"

        );

    }

    /* ======================================================
       LATENCY
    ====================================================== */

    setLatency(ms) {

        this.update(

            "latency",

            `${ms} ms`

        );

    }

    /* ======================================================
       USER
    ====================================================== */

    setUser(name) {

        this.update(

            "user",

            name

        );

    }

    /* ======================================================
       CLOCK
    ====================================================== */

    startClock() {

        this.stopClock();

        this.timer = setInterval(() => {

            const now = new Date();

            this.update(

                "clock",

                now.toLocaleTimeString()

            );

        }, 1000);

    }

    stopClock() {

        if (this.timer) {

            clearInterval(this.timer);

            this.timer = null;

        }

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    registerEvents() {

        if (!this.eventBus?.on) {

            return;

        }

        this.eventBus.on(

            "connection:changed",

            state =>

                this.setConnection(state)

        );

        this.eventBus.on(

            "market:status",

            state =>

                this.setMarketStatus(state)

        );

        this.eventBus.on(

            "network:latency",

            latency =>

                this.setLatency(latency)

        );

        this.eventBus.on(

            "user:login",

            user =>

                this.setUser(

                    user.username ??

                    user.name ??

                    "User"

                )

        );

    }

    /* ======================================================
       DESTROY
    ====================================================== */

    destroy() {

        this.stopClock();

        this.element?.remove();

        this.items.clear();

    }

}

window.StatusBar = StatusBar;
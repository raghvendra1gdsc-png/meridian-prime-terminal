/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Market Clock Widget

   Features
   - Multiple time zones
   - Add/remove clocks
   - Live updates
   - Localized formatting
========================================================== */

"use strict";

class MarketClock {

    constructor(options = {}) {

        this.element = null;

        this.container = null;

        this.timer = null;

        this.clocks = [];

        this.format =
            options.format ?? "24h";

        this.defaultZones = [

            {
                name: "NSE",
                zone: "Asia/Kolkata"
            },

            {
                name: "NYSE",
                zone: "America/New_York"
            },

            {
                name: "LSE",
                zone: "Europe/London"
            }

        ];

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize(container = document.body) {

        if (!this.element) {

            this.render();

        }

        container.appendChild(this.element);

        this.defaultZones.forEach(zone => {

            this.addClock(
                zone.name,
                zone.zone
            );

        });

        this.start();

        return this;

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render() {

        this.element =
            document.createElement("div");

        this.element.className =
            "market-clock-widget";

        this.container =
            document.createElement("div");

        this.container.className =
            "market-clock-container";

        this.element.appendChild(
            this.container
        );

        return this.element;

    }

    /* ======================================================
       CLOCK MANAGEMENT
    ====================================================== */

    addClock(label, timeZone) {

        const card =
            document.createElement("div");

        card.className =
            "market-clock";

        const title =
            document.createElement("div");

        title.className =
            "market-clock-title";

        title.textContent = label;

        const time =
            document.createElement("div");

        time.className =
            "market-clock-time";

        card.appendChild(title);

        card.appendChild(time);

        this.container.appendChild(card);

        this.clocks.push({

            label,

            timeZone,

            element: time

        });

        this.updateClock(

            this.clocks[
                this.clocks.length - 1
            ]

        );

    }

    removeClock(label) {

        const index =

            this.clocks.findIndex(

                clock =>

                    clock.label === label

            );

        if (index === -1) {

            return;

        }

        this.container.children[index]?.remove();

        this.clocks.splice(index, 1);

    }

    /* ======================================================
       UPDATE
    ====================================================== */

    updateClock(clock) {

        clock.element.textContent =

            new Intl.DateTimeFormat(

                [],

                {

                    hour: "2-digit",

                    minute: "2-digit",

                    second: "2-digit",

                    hour12:

                        this.format !== "24h",

                    timeZone:

                        clock.timeZone

                }

            ).format(

                new Date()

            );

    }

    refresh() {

        this.clocks.forEach(clock =>

            this.updateClock(clock)

        );

    }

    /* ======================================================
       TIMER
    ====================================================== */

    start() {

        this.stop();

        this.refresh();

        this.timer = setInterval(

            () => this.refresh(),

            1000

        );

    }

    stop() {

        if (this.timer) {

            clearInterval(this.timer);

            this.timer = null;

        }

    }

    /* ======================================================
       SETTINGS
    ====================================================== */

    setFormat(format) {

        this.format = format;

        this.refresh();

    }

    clear() {

        this.stop();

        this.clocks = [];

        this.container.innerHTML = "";

    }

    /* ======================================================
       DESTROY
    ====================================================== */

    destroy() {

        this.stop();

        this.element?.remove();

        this.clocks = [];

    }

}

window.MarketClock = MarketClock;
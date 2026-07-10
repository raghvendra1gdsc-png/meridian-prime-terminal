/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Chart Controls

   Responsibilities
   - Timeframe selection
   - Chart type selection
   - Indicator toggle
   - Zoom controls
   - Reset
   - Fullscreen
   - Export
========================================================== */

"use strict";

class ChartControls {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.element = null;

        this.state = {

            timeframe: "1D",

            chartType: "candlestick",

            indicators: new Set(),

            fullscreen: false

        };

        this.timeframes = [

            "1m",
            "5m",
            "15m",
            "30m",
            "1H",
            "4H",
            "1D",
            "1W",
            "1M"

        ];

        this.chartTypes = [

            "candlestick",
            "line",
            "area",
            "ohlc"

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

        return this;

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render() {

        this.element =
            document.createElement("div");

        this.element.className =
            "chart-controls";

        this.element.appendChild(
            this.createTimeframeSelector()
        );

        this.element.appendChild(
            this.createChartTypeSelector()
        );

        this.element.appendChild(
            this.createButton(
                "Indicators",
                () => this.emit(
                    "chart:indicator-menu"
                )
            )
        );

        this.element.appendChild(
            this.createButton(
                "Zoom +",
                () => this.emit(
                    "chart:zoom-in"
                )
            )
        );

        this.element.appendChild(
            this.createButton(
                "Zoom -",
                () => this.emit(
                    "chart:zoom-out"
                )
            )
        );

        this.element.appendChild(
            this.createButton(
                "Reset",
                () => this.emit(
                    "chart:reset"
                )
            )
        );

        this.element.appendChild(
            this.createButton(
                "Fullscreen",
                () => this.toggleFullscreen()
            )
        );

        this.element.appendChild(
            this.createButton(
                "Export",
                () => this.emit(
                    "chart:export"
                )
            )
        );

        return this.element;

    }

    /* ======================================================
       CONTROLS
    ====================================================== */

    createButton(label, action) {

        const button =
            document.createElement("button");

        button.className =
            "chart-control-button";

        button.textContent = label;

        button.addEventListener(
            "click",
            action
        );

        return button;

    }

    createTimeframeSelector() {

        const select =
            document.createElement("select");

        select.className =
            "chart-timeframe";

        this.timeframes.forEach(tf => {

            const option =
                document.createElement("option");

            option.value = tf;

            option.textContent = tf;

            if (tf === this.state.timeframe) {

                option.selected = true;

            }

            select.appendChild(option);

        });

        select.addEventListener(
            "change",
            event => {

                this.state.timeframe =
                    event.target.value;

                this.emit(
                    "chart:timeframe",
                    this.state.timeframe
                );

            }
        );

        return select;

    }

    createChartTypeSelector() {

        const select =
            document.createElement("select");

        select.className =
            "chart-type";

        this.chartTypes.forEach(type => {

            const option =
                document.createElement("option");

            option.value = type;

            option.textContent =

                type.charAt(0).toUpperCase() +

                type.slice(1);

            if (

                type ===

                this.state.chartType

            ) {

                option.selected = true;

            }

            select.appendChild(option);

        });

        select.addEventListener(
            "change",
            event => {

                this.state.chartType =
                    event.target.value;

                this.emit(
                    "chart:type",
                    this.state.chartType
                );

            }
        );

        return select;

    }

    /* ======================================================
       INDICATORS
    ====================================================== */

    addIndicator(name) {

        this.state.indicators.add(name);

        this.emit(
            "chart:indicator:add",
            name
        );

    }

    removeIndicator(name) {

        this.state.indicators.delete(name);

        this.emit(
            "chart:indicator:remove",
            name
        );

    }

    toggleIndicator(name) {

        if (

            this.state.indicators.has(name)

        ) {

            this.removeIndicator(name);

        } else {

            this.addIndicator(name);

        }

    }

    /* ======================================================
       FULLSCREEN
    ====================================================== */

    toggleFullscreen() {

        this.state.fullscreen =
            !this.state.fullscreen;

        this.emit(

            "chart:fullscreen",

            this.state.fullscreen

        );

    }

    /* ======================================================
       STATE
    ====================================================== */

    getState() {

        return {

            timeframe:
                this.state.timeframe,

            chartType:
                this.state.chartType,

            indicators:
                Array.from(
                    this.state.indicators
                ),

            fullscreen:
                this.state.fullscreen

        };

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    emit(event, payload) {

        this.eventBus?.emit?.(

            event,

            payload

        );

    }

    /* ======================================================
       DESTROY
    ====================================================== */

    destroy() {

        this.element?.remove();

        this.state.indicators.clear();

    }

}

window.ChartControls = ChartControls;
/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Dashboard Controller

   Handles:
   - Dashboard lifecycle
   - Widget registration
   - Refresh
   - EventBus integration
========================================================== */

"use strict";

class Dashboard {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.widgets = new Map();

        this.running = false;

        this.lastRefresh = null;

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.registerEvents();

        return this;

    }

    /* ======================================================
       START
    ====================================================== */

    start() {

        this.running = true;

        this.refresh();

        return this;

    }

    /* ======================================================
       STOP
    ====================================================== */

    stop() {

        this.running = false;

    }

    /* ======================================================
       REGISTER WIDGET
    ====================================================== */

    register(name, widget) {

        this.widgets.set(

            name,

            widget

        );

        return widget;

    }

    unregister(name) {

        return this.widgets.delete(name);

    }

    getWidget(name) {

        return this.widgets.get(name) || null;

    }

    getWidgets() {

        return Array.from(this.widgets.keys());

    }

    /* ======================================================
       REFRESH
    ====================================================== */

    refresh() {

        if (!this.running) {

            return;

        }

        this.lastRefresh = Date.now();

        for (const widget of this.widgets.values()) {

            if (

                widget &&

                typeof widget.refresh === "function"

            ) {

                try {

                    widget.refresh();

                }

                catch (error) {

                    console.error(error);

                }

            }

        }

        this.emit(

            "dashboard:refreshed",

            {

                timestamp: this.lastRefresh

            }

        );

    }

    /* ======================================================
       SHOW / HIDE
    ====================================================== */

    show(name) {

        const widget = this.getWidget(name);

        if (

            widget &&

            typeof widget.show === "function"

        ) {

            widget.show();

        }

    }

    hide(name) {

        const widget = this.getWidget(name);

        if (

            widget &&

            typeof widget.hide === "function"

        ) {

            widget.hide();

        }

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    registerEvents() {

        if (

            !this.eventBus ||

            !this.eventBus.on

        ) {

            return;

        }

        this.eventBus.on(

            "dashboard:refresh",

            () => this.refresh()

        );

    }

    emit(event, payload) {

        if (

            this.eventBus &&

            this.eventBus.emit

        ) {

            this.eventBus.emit(

                event,

                payload

            );

        }

    }

    /* ======================================================
       STATUS
    ====================================================== */

    status() {

        return {

            running: this.running,

            widgets: this.widgets.size,

            lastRefresh: this.lastRefresh

        };

    }

}

window.Dashboard = Dashboard;
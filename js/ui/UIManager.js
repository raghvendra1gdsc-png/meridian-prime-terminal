/* ==========================================================
   JPMC PORTFOLIO TRACKER
   UI Manager
========================================================== */

"use strict";

class UIManager {

    constructor() {

        this.components = new Map();

        this.initialized = false;

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        if (this.initialized) {

            return;

        }

        this.initialized = true;

        logger.info("UI Manager initialized");

        eventBus.emit("ui:initialized");

    }

    /* ======================================================
       REGISTER
    ====================================================== */

    register(name, component) {

        this.components.set(name, component);

        eventBus.emit("ui:registered", {

            name,

            component

        });

    }

    /* ======================================================
       UNREGISTER
    ====================================================== */

    unregister(name) {

        if (!this.components.has(name)) {

            return false;

        }

        this.components.delete(name);

        eventBus.emit("ui:unregistered", name);

        return true;

    }

    /* ======================================================
       GET
    ====================================================== */

    get(name) {

        return this.components.get(name);

    }

    /* ======================================================
       EXISTS
    ====================================================== */

    has(name) {

        return this.components.has(name);

    }

    /* ======================================================
       SHOW
    ====================================================== */

    show(name) {

        const component = this.get(name);

        if (component?.show) {

            component.show();

        }

    }

    /* ======================================================
       HIDE
    ====================================================== */

    hide(name) {

        const component = this.get(name);

        if (component?.hide) {

            component.hide();

        }

    }

    /* ======================================================
       TOGGLE
    ====================================================== */

    toggle(name) {

        const component = this.get(name);

        if (component?.toggle) {

            component.toggle();

        }

    }

    /* ======================================================
       REFRESH ALL
    ====================================================== */

    refresh() {

        for (const component of this.components.values()) {

            if (component.refresh) {

                component.refresh();

            }

        }

        eventBus.emit("ui:refresh");

    }

    /* ======================================================
       DESTROY
    ====================================================== */

    destroy() {

        for (const component of this.components.values()) {

            if (component.destroy) {

                component.destroy();

            }

        }

        this.components.clear();

        this.initialized = false;

        eventBus.emit("ui:destroyed");

    }

    /* ======================================================
       STATS
    ====================================================== */

    stats() {

        return {

            components: this.components.size,

            initialized: this.initialized

        };

    }

}

window.UIManager = UIManager;
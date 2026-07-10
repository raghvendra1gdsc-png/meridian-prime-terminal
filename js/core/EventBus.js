/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Event Bus
========================================================== */

"use strict";

class EventBus {

    constructor() {

        this.events = new Map();

        this.onceEvents = new Map();

        this.middlewares = [];

        this.history = [];

        this.maxHistory = 1000;

    }

    /* ======================================================
       SUBSCRIBE
    ====================================================== */

    on(event, callback) {

        if (!this.events.has(event)) {

            this.events.set(event, new Set());

        }

        this.events.get(event).add(callback);

        return () => this.off(event, callback);

    }

    /* ======================================================
       SUBSCRIBE ONCE
    ====================================================== */

    once(event, callback) {

        if (!this.onceEvents.has(event)) {

            this.onceEvents.set(event, new Set());

        }

        this.onceEvents.get(event).add(callback);

    }

    /* ======================================================
       UNSUBSCRIBE
    ====================================================== */

    off(event, callback) {

        if (!this.events.has(event)) return;

        this.events.get(event).delete(callback);

    }

    /* ======================================================
       EMIT
    ====================================================== */

    emit(event, payload = {}) {

        const record = {

            event,

            payload,

            timestamp: Date.now()

        };

        this.history.push(record);

        if (this.history.length > this.maxHistory) {

            this.history.shift();

        }

        for (const middleware of this.middlewares) {

            middleware(record);

        }

        if (this.events.has(event)) {

            this.events.get(event).forEach(listener => {

                try {

                    listener(payload);

                }

                catch (error) {

                    console.error(error);

                }

            });

        }

        if (this.onceEvents.has(event)) {

            this.onceEvents.get(event).forEach(listener => {

                try {

                    listener(payload);

                }

                catch (error) {

                    console.error(error);

                }

            });

            this.onceEvents.delete(event);

        }

    }

    /* ======================================================
       MIDDLEWARE
    ====================================================== */

    use(callback) {

        this.middlewares.push(callback);

    }

    /* ======================================================
       REMOVE ALL
    ====================================================== */

    removeAll(event) {

        if (event) {

            this.events.delete(event);

            this.onceEvents.delete(event);

            return;

        }

        this.events.clear();

        this.onceEvents.clear();

    }

    /* ======================================================
       WAIT FOR EVENT
    ====================================================== */

    waitFor(event, timeout = 0) {

        return new Promise((resolve, reject) => {

            let timer = null;

            const unsubscribe = this.on(event, payload => {

                if (timer) {

                    clearTimeout(timer);

                }

                unsubscribe();

                resolve(payload);

            });

            if (timeout > 0) {

                timer = setTimeout(() => {

                    unsubscribe();

                    reject(new Error("Event timeout"));

                }, timeout);

            }

        });

    }

    /* ======================================================
       HISTORY
    ====================================================== */

    getHistory(event = null) {

        if (!event) {

            return [...this.history];

        }

        return this.history.filter(item => item.event === event);

    }

    clearHistory() {

        this.history.length = 0;

    }

    /* ======================================================
       DEBUG
    ====================================================== */

    getStats() {

        return {

            events: this.events.size,

            onceEvents: this.onceEvents.size,

            middlewares: this.middlewares.length,

            history: this.history.length

        };

    }

}

/* ==========================================================
   GLOBAL INSTANCE
========================================================== */

const eventBus = new EventBus();

window.EventBus = EventBus;
window.eventBus = eventBus;
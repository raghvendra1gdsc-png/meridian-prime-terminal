/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Institutional Logger
========================================================== */

"use strict";

class Logger {

    constructor() {

        this.logs = [];

        this.maxLogs = 10000;

        this.levels = {
            TRACE: 0,
            DEBUG: 1,
            INFO: 2,
            WARN: 3,
            ERROR: 4,
            FATAL: 5
        };

        this.currentLevel = this.levels.INFO;

        this.listeners = [];

    }

    /* ======================================================
       LEVEL
    ====================================================== */

    setLevel(level) {

        const value = this.levels[level];

        if (value !== undefined) {

            this.currentLevel = value;

        }

    }

    /* ======================================================
       WRITE
    ====================================================== */

    write(level, message, data = null) {

        if (this.levels[level] < this.currentLevel) {

            return;

        }

        const record = {

            timestamp: new Date().toISOString(),

            level,

            message,

            data

        };

        this.logs.push(record);

        if (this.logs.length > this.maxLogs) {

            this.logs.shift();

        }

        this.listeners.forEach(listener => {

            try {

                listener(record);

            }

            catch (e) {

                console.error(e);

            }

        });

        switch (level) {

            case "TRACE":
            case "DEBUG":
                console.debug(record);
                break;

            case "INFO":
                console.info(record);
                break;

            case "WARN":
                console.warn(record);
                break;

            case "ERROR":
            case "FATAL":
                console.error(record);
                break;

        }

    }

    trace(message, data) {

        this.write("TRACE", message, data);

    }

    debug(message, data) {

        this.write("DEBUG", message, data);

    }

    info(message, data) {

        this.write("INFO", message, data);

    }

    warn(message, data) {

        this.write("WARN", message, data);

    }

    error(message, data) {

        this.write("ERROR", message, data);

    }

    fatal(message, data) {

        this.write("FATAL", message, data);

    }

    /* ======================================================
       PERFORMANCE
    ====================================================== */

    startTimer(label) {

        performance.mark(label + "-start");

    }

    endTimer(label) {

        performance.mark(label + "-end");

        performance.measure(

            label,

            label + "-start",

            label + "-end"

        );

        const measure = performance
            .getEntriesByName(label)
            .pop();

        this.info(

            `${label} completed`,

            {

                duration: measure.duration

            }

        );

        return measure.duration;

    }

    /* ======================================================
       QUERY
    ====================================================== */

    getLogs(level = null) {

        if (!level) {

            return [...this.logs];

        }

        return this.logs.filter(

            log => log.level === level

        );

    }

    clear() {

        this.logs.length = 0;

    }

    /* ======================================================
       EXPORT
    ====================================================== */

    exportJSON() {

        return JSON.stringify(

            this.logs,

            null,

            2

        );

    }

    /* ======================================================
       LISTENERS
    ====================================================== */

    subscribe(callback) {

        this.listeners.push(callback);

    }

    unsubscribe(callback) {

        this.listeners = this.listeners.filter(

            listener => listener !== callback

        );

    }

    /* ======================================================
       STATS
    ====================================================== */

    stats() {

        return {

            entries: this.logs.length,

            level: this.currentLevel,

            listeners: this.listeners.length

        };

    }

}

/* ==========================================================
   GLOBAL LOGGER
========================================================== */

const logger = new Logger();

window.Logger = Logger;
window.logger = logger;
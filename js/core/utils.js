/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Core Utilities
========================================================== */

"use strict";

class Utils {

    /* ======================================================
       ID
    ====================================================== */

    static uuid(prefix = "ID") {

        return (
            prefix +
            "_" +
            Date.now() +
            "_" +
            Math.random()
                .toString(36)
                .slice(2, 10)
        );

    }


    /* ======================================================
       TIME
    ====================================================== */

    static now() {

        return Date.now();

    }


    static sleep(ms) {

        return new Promise(resolve => {

            setTimeout(resolve, ms);

        });

    }


    static formatDate(timestamp) {

        return new Date(timestamp)

            .toLocaleString();

    }


    /* ======================================================
       NUMBERS
    ====================================================== */

    static clamp(value, min, max) {

        return Math.min(

            Math.max(value, min),

            max

        );

    }


    static round(value, decimals = 2) {

        const factor =

            Math.pow(10, decimals);

        return Math.round(value * factor) / factor;

    }


    static percentChange(oldValue, newValue) {

        if (oldValue === 0) {

            return 0;

        }

        return (

            (newValue - oldValue)

            /

            oldValue

        ) * 100;

    }


    static random(min = 0, max = 1) {

        return (

            Math.random()

            *

            (max - min)

        ) + min;

    }


    /* ======================================================
       OBJECTS
    ====================================================== */

    static deepClone(object) {

        return structuredClone(object);

    }


    static merge(...objects) {

        return Object.assign(

            {},

            ...objects

        );

    }


    /* ======================================================
       ARRAYS
    ====================================================== */

    static sum(values = []) {

        return values.reduce(

            (a, b) => a + b,

            0

        );

    }


    static average(values = []) {

        if (!values.length) {

            return 0;

        }

        return (

            this.sum(values)

            /

            values.length

        );

    }


    static max(values = []) {

        return Math.max(...values);

    }


    static min(values = []) {

        return Math.min(...values);

    }


    static last(values = []) {

        return values.length

            ? values[values.length - 1]

            : null;

    }


    static unique(values = []) {

        return [

            ...new Set(values)

        ];

    }


    /* ======================================================
       FORMAT
    ====================================================== */

    static currency(

        value,

        currency = "USD"

    ) {

        return new Intl.NumberFormat(

            "en-US",

            {

                style: "currency",

                currency

            }

        ).format(value);

    }


    static number(value) {

        return new Intl.NumberFormat(

            "en-US"

        ).format(value);

    }


    /* ======================================================
       VALIDATION
    ====================================================== */

    static isNumber(value) {

        return (

            typeof value === "number"

            &&

            Number.isFinite(value)

        );

    }


    static isObject(value) {

        return (

            value !== null

            &&

            typeof value === "object"

            &&

            !Array.isArray(value)

        );

    }


    static isEmpty(value) {

        if (

            value == null

        ) {

            return true;

        }

        if (

            Array.isArray(value)

        ) {

            return value.length === 0;

        }

        if (

            this.isObject(value)

        ) {

            return Object.keys(value).length === 0;

        }

        return value === "";

    }


    /* ======================================================
       DEBOUNCE
    ====================================================== */

    static debounce(fn, delay = 300) {

        let timer;

        return (...args) => {

            clearTimeout(timer);

            timer = setTimeout(

                () => fn(...args),

                delay

            );

        };

    }


    /* ======================================================
       THROTTLE
    ====================================================== */

    static throttle(fn, delay = 100) {

        let waiting = false;

        return (...args) => {

            if (waiting) {

                return;

            }

            waiting = true;

            fn(...args);

            setTimeout(() => {

                waiting = false;

            }, delay);

        };

    }

}

window.Utils = Utils;
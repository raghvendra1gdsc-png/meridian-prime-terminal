/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Scanner Condition
========================================================== */

"use strict";

class ScannerCondition {

    constructor({

        id = crypto.randomUUID(),

        field,

        operator,

        value,

        enabled = true,

        tolerance = 0,

        metadata = {}

    } = {}) {

        this.id = id;

        this.field = field;

        this.operator = operator;

        this.value = value;

        this.enabled = enabled;

        this.tolerance = tolerance;

        this.metadata = metadata;

    }

    /* ======================================================
       EVALUATE
    ====================================================== */

    evaluate(data) {

        if (!this.enabled) {

            return true;

        }

        if (!(this.field in data)) {

            return false;

        }

        const actual = data[this.field];

        const expected = this.value;

        switch (this.operator) {

            case ">":

                return actual > expected;

            case ">=":

                return actual >= expected;

            case "<":

                return actual < expected;

            case "<=":

                return actual <= expected;

            case "==":

                return actual == expected;

            case "===":

                return actual === expected;

            case "!=":

                return actual != expected;

            case "!==":

                return actual !== expected;

            case "between":

                return (

                    actual >= expected[0] &&

                    actual <= expected[1]

                );

            case "outside":

                return (

                    actual < expected[0] ||

                    actual > expected[1]

                );

            case "contains":

                return actual.includes(expected);

            case "startsWith":

                return actual.startsWith(expected);

            case "endsWith":

                return actual.endsWith(expected);

            case "crossAbove":

                return (

                    data.previous < expected &&

                    actual >= expected

                );

            case "crossBelow":

                return (

                    data.previous > expected &&

                    actual <= expected

                );

            case "near":

                return (

                    Math.abs(

                        actual -

                        expected

                    ) <= this.tolerance

                );

            default:

                throw new Error(

                    `Unknown operator: ${this.operator}`

                );

        }

    }

    /* ======================================================
       ENABLE
    ====================================================== */

    enable() {

        this.enabled = true;

    }

    /* ======================================================
       DISABLE
    ====================================================== */

    disable() {

        this.enabled = false;

    }

    /* ======================================================
       UPDATE VALUE
    ====================================================== */

    setValue(value) {

        this.value = value;

    }

    /* ======================================================
       UPDATE OPERATOR
    ====================================================== */

    setOperator(operator) {

        this.operator = operator;

    }

    /* ======================================================
       SERIALIZE
    ====================================================== */

    toJSON() {

        return {

            id: this.id,

            field: this.field,

            operator: this.operator,

            value: this.value,

            enabled: this.enabled,

            tolerance: this.tolerance,

            metadata: this.metadata

        };

    }

}

window.ScannerCondition = ScannerCondition;
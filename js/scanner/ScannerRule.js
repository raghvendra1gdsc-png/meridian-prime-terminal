/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Scanner Rule
========================================================== */

"use strict";

class ScannerRule {

    constructor({

        id = crypto.randomUUID(),

        name = "Unnamed Rule",

        description = "",

        enabled = true,

        priority = 0,

        conditions = [],

        metadata = {}

    } = {}) {

        this.id = id;

        this.name = name;

        this.description = description;

        this.enabled = enabled;

        this.priority = priority;

        this.conditions = conditions;

        this.metadata = metadata;

        this.createdAt = Date.now();

        this.updatedAt = this.createdAt;

    }

    /* ======================================================
       CONDITION MANAGEMENT
    ====================================================== */

    addCondition(condition) {

        this.conditions.push(condition);

        this.updatedAt = Date.now();

    }

    removeCondition(index) {

        if (

            index < 0 ||

            index >= this.conditions.length

        ) {

            return false;

        }

        this.conditions.splice(index, 1);

        this.updatedAt = Date.now();

        return true;

    }

    clearConditions() {

        this.conditions = [];

        this.updatedAt = Date.now();

    }

    getConditions() {

        return [...this.conditions];

    }

    /* ======================================================
       ENABLE / DISABLE
    ====================================================== */

    enable() {

        this.enabled = true;

        this.updatedAt = Date.now();

    }

    disable() {

        this.enabled = false;

        this.updatedAt = Date.now();

    }

    toggle() {

        this.enabled = !this.enabled;

        this.updatedAt = Date.now();

    }

    /* ======================================================
       EVALUATION
    ====================================================== */

    evaluate(data) {

        if (!this.enabled) {

            return false;

        }

        if (this.conditions.length === 0) {

            return true;

        }

        for (

            const condition of this.conditions

        ) {

            if (

                typeof condition.evaluate !==

                "function"

            ) {

                continue;

            }

            if (

                !condition.evaluate(data)

            ) {

                return false;

            }

        }

        return true;

    }

    /* ======================================================
       CLONE
    ====================================================== */

    clone() {

        return new ScannerRule({

            name: this.name,

            description: this.description,

            enabled: this.enabled,

            priority: this.priority,

            conditions: [...this.conditions],

            metadata: {

                ...this.metadata

            }

        });

    }

    /* ======================================================
       SERIALIZE
    ====================================================== */

    toJSON() {

        return {

            id: this.id,

            name: this.name,

            description: this.description,

            enabled: this.enabled,

            priority: this.priority,

            conditionCount:

                this.conditions.length,

            metadata: this.metadata,

            createdAt: this.createdAt,

            updatedAt: this.updatedAt

        };

    }

}

window.ScannerRule = ScannerRule;
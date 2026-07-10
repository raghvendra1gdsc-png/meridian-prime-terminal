/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Scanner Result
========================================================== */

"use strict";

class ScannerResult {

    constructor({

        symbol,

        exchange = "",

        ruleId = "",

        ruleName = "",

        price = 0,

        change = 0,

        changePercent = 0,

        volume = 0,

        score = 0,

        matchedConditions = [],

        metadata = {}

    } = {}) {

        this.id = crypto.randomUUID();

        this.symbol = symbol;

        this.exchange = exchange;

        this.ruleId = ruleId;

        this.ruleName = ruleName;

        this.price = price;

        this.change = change;

        this.changePercent = changePercent;

        this.volume = volume;

        this.score = score;

        this.matchedConditions = matchedConditions;

        this.metadata = metadata;

        this.timestamp = Date.now();

    }

    /* ======================================================
       SCORE
    ====================================================== */

    setScore(score) {

        this.score = score;

    }

    incrementScore(value = 1) {

        this.score += value;

    }

    /* ======================================================
       CONDITIONS
    ====================================================== */

    addCondition(condition) {

        this.matchedConditions.push(

            condition

        );

    }

    clearConditions() {

        this.matchedConditions = [];

    }

    /* ======================================================
       TAGS
    ====================================================== */

    addTag(tag) {

        if (

            !this.metadata.tags

        ) {

            this.metadata.tags = [];

        }

        if (

            !this.metadata.tags.includes(tag)

        ) {

            this.metadata.tags.push(tag);

        }

    }

    hasTag(tag) {

        return (

            this.metadata.tags || []

        ).includes(tag);

    }

    /* ======================================================
       AGE
    ====================================================== */

    age() {

        return (

            Date.now() -

            this.timestamp

        );

    }

    /* ======================================================
       SERIALIZE
    ====================================================== */

    toJSON() {

        return {

            id: this.id,

            symbol: this.symbol,

            exchange: this.exchange,

            ruleId: this.ruleId,

            ruleName: this.ruleName,

            price: this.price,

            change: this.change,

            changePercent: this.changePercent,

            volume: this.volume,

            score: this.score,

            matchedConditions:

                this.matchedConditions,

            metadata: this.metadata,

            timestamp: this.timestamp

        };

    }

}

window.ScannerResult = ScannerResult;
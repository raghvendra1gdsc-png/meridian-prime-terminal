/* ==========================================================
   JPMC PORTFOLIO TRACKER
   News Alerts
========================================================== */

"use strict";

class NewsAlerts {

    constructor() {

        this.rules = [];

        this.enabled = true;

        this.history = [];

        this.maxHistory = 200;

        this.initialize();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        eventBus.on(

            "news:new",

            article => {

                this.process(article);

            }

        );

    }

    /* ======================================================
       ENABLE / DISABLE
    ====================================================== */

    enable() {

        this.enabled = true;

    }

    disable() {

        this.enabled = false;

    }

    /* ======================================================
       ADD RULE
    ====================================================== */

    addRule(rule) {

        this.rules.push({

            id: crypto.randomUUID(),

            enabled: true,

            ...rule

        });

    }

    /* ======================================================
       REMOVE RULE
    ====================================================== */

    removeRule(id) {

        this.rules = this.rules.filter(

            rule => rule.id !== id

        );

    }

    /* ======================================================
       PROCESS ARTICLE
    ====================================================== */

    process(article) {

        if (!this.enabled) {

            return;

        }

        for (const rule of this.rules) {

            if (!rule.enabled) {

                continue;

            }

            if (

                this.matches(

                    article,

                    rule

                )

            ) {

                this.trigger(

                    article,

                    rule

                );

            }

        }

    }

    /* ======================================================
       MATCH RULE
    ====================================================== */

    matches(article, rule) {

        if (

            rule.keyword

        ) {

            const text = [

                article.title || "",

                article.description || ""

            ]

            .join(" ")

            .toLowerCase();

            if (

                !text.includes(

                    rule.keyword.toLowerCase()

                )

            ) {

                return false;

            }

        }

        if (

            rule.symbol

        ) {

            if (

                !Array.isArray(

                    article.symbols

                ) ||

                !article.symbols.includes(

                    rule.symbol

                )

            ) {

                return false;

            }

        }

        if (

            rule.category

        ) {

            if (

                article.category !==

                rule.category

            ) {

                return false;

            }

        }

        if (

            rule.source

        ) {

            if (

                article.source !==

                rule.source

            ) {

                return false;

            }

        }

        if (

            rule.sentiment

        ) {

            const sentiment =

                article.sentiment ||

                article.sentimentData?.sentiment;

            if (

                sentiment !==

                rule.sentiment

            ) {

                return false;

            }

        }

        return true;

    }

    /* ======================================================
       TRIGGER ALERT
    ====================================================== */

    trigger(article, rule) {

        const alert = {

            timestamp: Date.now(),

            article,

            rule

        };

        this.history.unshift(alert);

        while (

            this.history.length >

            this.maxHistory

        ) {

            this.history.pop();

        }

        eventBus.emit(

            "news:alert",

            alert

        );

        logger.info(

            "News Alert:",

            article.title

        );

    }

    /* ======================================================
       HISTORY
    ====================================================== */

    getHistory() {

        return [...this.history];

    }

    clearHistory() {

        this.history = [];

    }

    /* ======================================================
       RULES
    ====================================================== */

    getRules() {

        return [...this.rules];

    }

}
window.NewsAlerts = NewsAlerts;
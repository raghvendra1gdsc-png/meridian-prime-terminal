/* ==========================================================
   JPMC PORTFOLIO TRACKER
   AI :: News Analyzer
   Scores headline sentiment and flags market-moving events.
========================================================== */

"use strict";

class NewsAnalyzer {

    constructor(options = {}) {

        this.positiveWords = options.positiveWords || [

            "beat", "beats", "surge", "record", "upgrade", "growth",
            "profit", "strong", "rally", "outperform", "raises",
            "expansion", "bullish", "gain", "gains", "approval"

        ];

        this.negativeWords = options.negativeWords || [

            "miss", "misses", "plunge", "downgrade", "loss", "losses",
            "weak", "selloff", "underperform", "cuts", "lawsuit",
            "investigation", "bearish", "decline", "recall", "fraud"

        ];

        this.eventTags = options.eventTags || {

            earnings: ["earnings", "eps", "quarterly results", "guidance"],

            merger: ["merger", "acquisition", "acquire", "buyout"],

            regulatory: ["sec", "regulator", "investigation", "lawsuit", "fine"],

            leadership: ["ceo", "cfo", "resign", "appoint", "executive"],

            macro: ["fed", "inflation", "rate hike", "interest rate", "gdp"]

        };

    }

    /* ==========================================
       SCORE A SINGLE HEADLINE
    ========================================== */

    scoreHeadline(headline) {

        const text = headline.toLowerCase();

        let score = 0;

        this.positiveWords.forEach(word => {

            if (text.includes(word)) score += 1;

        });

        this.negativeWords.forEach(word => {

            if (text.includes(word)) score -= 1;

        });

        const sentiment =
            score > 0 ? "positive" : score < 0 ? "negative" : "neutral";

        const tags = this.tagEvents(text);

        return { title: headline, score, sentiment, tags };

    }

    /* ==========================================
       EVENT TAGGING
    ========================================== */

    tagEvents(text) {

        const matched = [];

        Object.keys(this.eventTags).forEach(tag => {

            const keywords = this.eventTags[tag];

            if (keywords.some(keyword => text.includes(keyword))) {

                matched.push(tag);

            }

        });

        return matched;

    }

    /* ==========================================
       ANALYZE A BATCH OF HEADLINES
       headlines: array of strings
    ========================================== */

    analyze(symbol, headlines = []) {

        if (!headlines.length) {

            return {

                symbol,

                sentimentScore: 0,

                sentimentLabel: "neutral",

                headlines: [],

                importantEvents: []

            };

        }

        const scored = headlines.map(h => this.scoreHeadline(h));

        const totalScore =
            scored.reduce((sum, item) => sum + item.score, 0);

        const avgScore = totalScore / scored.length;

        const sentimentLabel = this.labelScore(avgScore);

        const importantEvents = scored

            .filter(item => item.tags.length > 0)

            .map(item => ({

                title: item.title,

                tags: item.tags

            }));

        return {

            symbol,

            sentimentScore: avgScore,

            sentimentLabel,

            headlines: scored,

            importantEvents

        };

    }

    /* ==========================================
       LABEL A NUMERIC SCORE
    ========================================== */

    labelScore(score) {

        if (score >= 0.75) return "strongly positive";

        if (score >= 0.25) return "positive";

        if (score <= -0.75) return "strongly negative";

        if (score <= -0.25) return "negative";

        return "neutral";

    }

    /* ==========================================
       RANK HEADLINES BY IMPORTANCE
       (tagged events first, then by |score|)
    ========================================== */

    rankByImportance(scoredHeadlines) {

        return [...scoredHeadlines].sort((a, b) => {

            const aWeight = (a.tags.length ? 10 : 0) + Math.abs(a.score);

            const bWeight = (b.tags.length ? 10 : 0) + Math.abs(b.score);

            return bWeight - aWeight;

        });

    }

}

/* ==========================================================
   EXPORTS
========================================================== */

window.NewsAnalyzer = NewsAnalyzer;
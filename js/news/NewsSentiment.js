/* ==========================================================
   JPMC PORTFOLIO TRACKER
   News Sentiment Analyzer
========================================================== */

"use strict";

class NewsSentiment {

    static positiveWords = [

        "gain","gains","growth","beat","beats",
        "strong","surge","record","upgrade",
        "profit","profits","bullish","buy",
        "positive","optimistic","outperform",
        "expand","expansion","recovery",
        "innovation","momentum","success"

    ];

    static negativeWords = [

        "loss","losses","drop","decline",
        "downgrade","weak","bearish",
        "sell","negative","recession",
        "bankruptcy","lawsuit","fraud",
        "crash","risk","warning",
        "investigation","miss","cut"

    ];

    /* ======================================================
       ANALYZE ARTICLE
    ====================================================== */

    static analyze(article) {

        const text = [

            article.title || "",

            article.description || ""

        ]

        .join(" ")

        .toLowerCase();

        let positive = 0;

        let negative = 0;

        const matches = [];

        for (const word of this.positiveWords) {

            if (text.includes(word)) {

                positive++;

                matches.push(word);

            }

        }

        for (const word of this.negativeWords) {

            if (text.includes(word)) {

                negative++;

                matches.push(word);

            }

        }

        const score = positive - negative;

        let sentiment = "neutral";

        if (score > 0) {

            sentiment = "positive";

        }

        if (score < 0) {

            sentiment = "negative";

        }

        const confidence =

            matches.length === 0

                ? 0

                : Math.min(

                    100,

                    Math.abs(score) *

                    20 +

                    matches.length * 5

                );

        return {

            sentiment,

            score,

            confidence,

            positive,

            negative,

            matches

        };

    }

    /* ======================================================
       BATCH ANALYSIS
    ====================================================== */

    static analyzeAll(articles) {

        return articles.map(article => ({

            ...article,

            sentimentData:

                this.analyze(article)

        }));

    }

    /* ======================================================
       SUMMARY
    ====================================================== */

    static summary(articles) {

        let positive = 0;

        let negative = 0;

        let neutral = 0;

        for (const article of articles) {

            const result =

                this.analyze(article);

            switch (

                result.sentiment

            ) {

                case "positive":

                    positive++;

                    break;

                case "negative":

                    negative++;

                    break;

                default:

                    neutral++;

            }

        }

        return {

            positive,

            negative,

            neutral,

            total: articles.length

        };

    }

}

window.NewsSentiment = NewsSentiment;
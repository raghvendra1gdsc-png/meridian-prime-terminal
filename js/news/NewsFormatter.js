/* ==========================================================
   JPMC PORTFOLIO TRACKER
   News Formatter
========================================================== */

"use strict";

class NewsFormatter {

    /* ======================================================
       HEADLINE
    ====================================================== */

    static headline(text, maxLength = 120) {

        if (!text) return "";

        if (text.length <= maxLength) {

            return text;

        }

        return text.substring(0, maxLength).trim() + "...";

    }

    /* ======================================================
       DESCRIPTION
    ====================================================== */

    static description(text, maxLength = 250) {

        if (!text) return "";

        if (text.length <= maxLength) {

            return text;

        }

        return text.substring(0, maxLength).trim() + "...";

    }

    /* ======================================================
       SOURCE
    ====================================================== */

    static source(source) {

        return source || "Unknown Source";

    }

    /* ======================================================
       SYMBOLS
    ====================================================== */

    static symbols(symbols) {

        if (!Array.isArray(symbols)) {

            return "";

        }

        return symbols.join(", ");

    }

    /* ======================================================
       DATE
    ====================================================== */

    static date(timestamp) {

        if (!timestamp) {

            return "";

        }

        return new Date(timestamp)

            .toLocaleDateString();

    }

    /* ======================================================
       TIME
    ====================================================== */

    static time(timestamp) {

        if (!timestamp) {

            return "";

        }

        return new Date(timestamp)

            .toLocaleTimeString();

    }

    /* ======================================================
       RELATIVE TIME
    ====================================================== */

    static relativeTime(timestamp) {

        if (!timestamp) {

            return "";

        }

        const seconds = Math.floor(

            (Date.now() - new Date(timestamp).getTime()) / 1000

        );

        if (seconds < 60) {

            return `${seconds}s ago`;

        }

        const minutes = Math.floor(seconds / 60);

        if (minutes < 60) {

            return `${minutes}m ago`;

        }

        const hours = Math.floor(minutes / 60);

        if (hours < 24) {

            return `${hours}h ago`;

        }

        const days = Math.floor(hours / 24);

        if (days < 30) {

            return `${days}d ago`;

        }

        const months = Math.floor(days / 30);

        if (months < 12) {

            return `${months}mo ago`;

        }

        const years = Math.floor(months / 12);

        return `${years}y ago`;

    }

    /* ======================================================
       SENTIMENT
    ====================================================== */

    static sentiment(sentiment) {

        switch ((sentiment || "").toLowerCase()) {

            case "positive":

                return "🟢 Positive";

            case "negative":

                return "🔴 Negative";

            default:

                return "⚪ Neutral";

        }

    }

    /* ======================================================
       BADGE CLASS
    ====================================================== */

    static badgeClass(sentiment) {

        switch ((sentiment || "").toLowerCase()) {

            case "positive":

                return "badge-success";

            case "negative":

                return "badge-danger";

            default:

                return "badge-secondary";

        }

    }

    /* ======================================================
       COMPLETE ARTICLE
    ====================================================== */

    static article(article) {

        return {

            ...article,

            title: this.headline(article.title),

            description: this.description(article.description),

            source: this.source(article.source),

            symbols: this.symbols(article.symbols),

            date: this.date(article.publishedAt),

            time: this.time(article.publishedAt),

            relativeTime: this.relativeTime(article.publishedAt),

            sentimentLabel: this.sentiment(

                article.sentiment ||

                article.sentimentData?.sentiment

            ),

            sentimentClass: this.badgeClass(

                article.sentiment ||

                article.sentimentData?.sentiment

            )

        };

    }

}

window.NewsFormatter = NewsFormatter;
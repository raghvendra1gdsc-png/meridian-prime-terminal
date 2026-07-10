/* ==========================================================
   JPMC PORTFOLIO TRACKER
   News Filter
========================================================== */

"use strict";

class NewsFilter {

    /* ======================================================
       CATEGORY
    ====================================================== */

    static byCategory(articles, category) {

        if (!category) {

            return [...articles];

        }

        return articles.filter(article =>

            article.category === category

        );

    }

    /* ======================================================
       SOURCE
    ====================================================== */

    static bySource(articles, source) {

        if (!source) {

            return [...articles];

        }

        return articles.filter(article =>

            article.source === source

        );

    }

    /* ======================================================
       SYMBOL
    ====================================================== */

    static bySymbol(articles, symbol) {

        if (!symbol) {

            return [...articles];

        }

        return articles.filter(article =>

            Array.isArray(article.symbols) &&

            article.symbols.includes(symbol)

        );

    }

    /* ======================================================
       SENTIMENT
    ====================================================== */

    static bySentiment(articles, sentiment) {

        if (!sentiment) {

            return [...articles];

        }

        return articles.filter(article =>

            article.sentiment === sentiment

        );

    }

    /* ======================================================
       DATE RANGE
    ====================================================== */

    static byDateRange(

        articles,

        start,

        end

    ) {

        return articles.filter(article => {

            const time = new Date(

                article.publishedAt ||

                article.receivedAt

            ).getTime();

            if (

                start &&

                time < start.getTime()

            ) {

                return false;

            }

            if (

                end &&

                time > end.getTime()

            ) {

                return false;

            }

            return true;

        });

    }

    /* ======================================================
       KEYWORD
    ====================================================== */

    static byKeyword(

        articles,

        keyword

    ) {

        if (!keyword) {

            return [...articles];

        }

        const query = keyword.toLowerCase();

        return articles.filter(article => {

            return (

                article.title?.toLowerCase().includes(query) ||

                article.description?.toLowerCase().includes(query)

            );

        });

    }

    /* ======================================================
       COMBINED FILTER
    ====================================================== */

    static apply(

        articles,

        options = {}

    ) {

        let result = [...articles];

        result = this.byCategory(

            result,

            options.category

        );

        result = this.bySource(

            result,

            options.source

        );

        result = this.bySymbol(

            result,

            options.symbol

        );

        result = this.bySentiment(

            result,

            options.sentiment

        );

        result = this.byKeyword(

            result,

            options.keyword

        );

        result = this.byDateRange(

            result,

            options.startDate,

            options.endDate

        );

        return result;

    }

}

window.NewsFilter = NewsFilter;
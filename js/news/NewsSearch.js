/* ==========================================================
   JPMC PORTFOLIO TRACKER
   News Search Engine
========================================================== */

"use strict";

class NewsSearch {

    constructor(manager) {

        this.manager = manager;

    }

    /* ======================================================
       SEARCH
    ====================================================== */

    search(query, options = {}) {

        if (!query) {

            return [];

        }

        const text = query.toLowerCase();

        const articles = this.manager.getArticles();

        let results = [];

        for (const article of articles) {

            let score = 0;

            score += this.scoreTitle(article, text);

            score += this.scoreDescription(article, text);

            score += this.scoreSource(article, text);

            score += this.scoreSymbols(article, text);

            if (score > 0) {

                results.push({

                    article,

                    score

                });

            }

        }

        results.sort(

            (a, b) => b.score - a.score

        );

        if (options.limit) {

            results = results.slice(

                0,

                options.limit

            );

        }

        return results.map(

            item => item.article

        );

    }

    /* ======================================================
       TITLE SCORE
    ====================================================== */

    scoreTitle(article, query) {

        if (!article.title) {

            return 0;

        }

        const title = article.title.toLowerCase();

        if (title === query) {

            return 100;

        }

        if (title.startsWith(query)) {

            return 50;

        }

        if (title.includes(query)) {

            return 25;

        }

        return 0;

    }

    /* ======================================================
       DESCRIPTION SCORE
    ====================================================== */

    scoreDescription(article, query) {

        if (!article.description) {

            return 0;

        }

        const desc =

            article.description.toLowerCase();

        return desc.includes(query)

            ? 15

            : 0;

    }

    /* ======================================================
       SOURCE SCORE
    ====================================================== */

    scoreSource(article, query) {

        if (!article.source) {

            return 0;

        }

        return article.source

            .toLowerCase()

            .includes(query)

            ? 10

            : 0;

    }

    /* ======================================================
       SYMBOL SCORE
    ====================================================== */

    scoreSymbols(article, query) {

        if (!article.symbols) {

            return 0;

        }

        return article.symbols.some(

            symbol =>

                symbol

                    .toLowerCase()

                    .includes(query)

        )

            ? 40

            : 0;

    }

    /* ======================================================
       LATEST MATCHES
    ====================================================== */

    latest(query, limit = 10) {

        return this.search(

            query,

            {

                limit

            }

        );

    }

}

window.NewsSearch = NewsSearch;
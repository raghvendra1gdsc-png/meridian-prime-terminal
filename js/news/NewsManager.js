/* ==========================================================
   JPMC PORTFOLIO TRACKER
   News Manager
========================================================== */

"use strict";

class NewsManager {

    constructor(newsService) {

        this.newsService = newsService || null;

        this.articles = [];

        this.articleMap = new Map();

        this.bookmarks = new Set();

        this.categories = new Set();

        this.maxArticles = 1000;

        this.initialized = false;

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    async initialize() {

        if (this.initialized) {

            return;

        }

        this.initialized = true;

        logger.info("News Manager initialized");

        eventBus.emit("news:initialized");

    }

    /* ======================================================
       SET SERVICE
    ====================================================== */

    setService(service) {

        this.newsService = service;

    }

    /* ======================================================
       ADD ARTICLE
    ====================================================== */

    addArticle(article) {

        if (!article) {

            return false;

        }

        const id = article.id ||

            article.url ||

            article.title;

        if (this.articleMap.has(id)) {

            return false;

        }

        article.id = id;

        article.receivedAt = Date.now();

        this.articleMap.set(id, article);

        this.articles.unshift(article);

        if (article.category) {

            this.categories.add(

                article.category

            );

        }

        while (

            this.articles.length >

            this.maxArticles

        ) {

            const removed =

                this.articles.pop();

            this.articleMap.delete(

                removed.id

            );

        }

        eventBus.emit(

            "news:new",

            article

        );

        return true;

    }

    /* ======================================================
       ADD MULTIPLE
    ====================================================== */

    addArticles(list) {

        if (!Array.isArray(list)) {

            return;

        }

        for (const article of list) {

            this.addArticle(article);

        }

        eventBus.emit(

            "news:updated",

            this.articles

        );

    }

    /* ======================================================
       GET ALL
    ====================================================== */

    getArticles() {

        return [...this.articles];

    }

    /* ======================================================
       GET ARTICLE
    ====================================================== */

    getArticle(id) {

        return this.articleMap.get(id);

    }

    /* ======================================================
       LATEST
    ====================================================== */

    latest(count = 20) {

        return this.articles.slice(

            0,

            count

        );

    }

    /* ======================================================
       CATEGORY
    ====================================================== */

    byCategory(category) {

        return this.articles.filter(

            article =>

                article.category ===

                category

        );

    }

    /* ======================================================
       SYMBOL
    ====================================================== */

    bySymbol(symbol) {

        return this.articles.filter(

            article => {

                if (

                    !article.symbols

                ) {

                    return false;

                }

                return article.symbols.includes(

                    symbol

                );

            }

        );

    }

    /* ======================================================
       SEARCH
    ====================================================== */

    search(query) {

        if (!query) {

            return [];

        }

        const text =

            query.toLowerCase();

        return this.articles.filter(

            article => {

                return (

                    article.title

                        ?.toLowerCase()

                        .includes(text)

                    ||

                    article.description

                        ?.toLowerCase()

                        .includes(text)

                );

            }

        );

    }

    /* ======================================================
       BOOKMARKS
    ====================================================== */

    bookmark(id) {

        this.bookmarks.add(id);

        eventBus.emit(

            "news:bookmark",

            id

        );

    }

    removeBookmark(id) {

        this.bookmarks.delete(id);

    }

    getBookmarks() {

        return [...this.bookmarks]

            .map(

                id =>

                    this.articleMap.get(id)

            )

            .filter(Boolean);

    }

    /* ======================================================
       REMOVE
    ====================================================== */

    remove(id) {

        if (

            !this.articleMap.has(id)

        ) {

            return;

        }

        this.articleMap.delete(id);

        this.articles =

            this.articles.filter(

                article =>

                    article.id !== id

            );

    }

    /* ======================================================
       CLEAR
    ====================================================== */

    clear() {

        this.articles = [];

        this.articleMap.clear();

        this.categories.clear();

        eventBus.emit(

            "news:cleared"

        );

    }

    /* ======================================================
       STATS
    ====================================================== */

    stats() {

        return {

            articles:

                this.articles.length,

            bookmarks:

                this.bookmarks.size,

            categories:

                this.categories.size

        };

    }

}

window.NewsManager = NewsManager;
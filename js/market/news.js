/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Market News Controller

   Responsibilities
   - Load latest news
   - Search news
   - Filter by symbol/category
   - Publish EventBus events
   - Coordinate NewsService
========================================================== */

"use strict";

class MarketNews {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.newsService =
            options.newsService ??
            window.NewsService ??
            null;

        this.news = [];

        this.loading = false;

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    async initialize() {

        this.registerEvents();

        await this.refresh();

        return this;

    }

    /* ======================================================
       REFRESH
    ====================================================== */

    async refresh() {

        if (

            this.loading ||

            !this.newsService

        ) {

            return;

        }

        this.loading = true;

        this.emit("news:loading", true);

        try {

            const news =

                await this.newsService.getLatestNews();

            this.news =

                Array.isArray(news)

                    ? news

                    : [];

            this.emit(

                "news:updated",

                this.news

            );

        }

        catch (error) {

            console.error(

                "News refresh failed",

                error

            );

            this.emit(

                "news:error",

                error

            );

        }

        finally {

            this.loading = false;

            this.emit(

                "news:loading",

                false

            );

        }

    }

    /* ======================================================
       SEARCH
    ====================================================== */

    async search(query) {

        if (

            !this.newsService ||

            !query

        ) {

            return [];

        }

        try {

            const results =

                await this.newsService.searchNews(query);

            this.emit(

                "news:search",

                results

            );

            return results;

        }

        catch (error) {

            console.error(error);

            return [];

        }

    }

    /* ======================================================
       SYMBOL FILTER
    ====================================================== */

    bySymbol(symbol) {

        return this.news.filter(item =>

            item.symbol === symbol ||

            item.ticker === symbol ||

            (Array.isArray(item.symbols) &&

             item.symbols.includes(symbol))

        );

    }

    /* ======================================================
       CATEGORY FILTER
    ====================================================== */

    byCategory(category) {

        return this.news.filter(item =>

            item.category === category

        );

    }

    /* ======================================================
       ACCESSORS
    ====================================================== */

    getAll() {

        return [...this.news];

    }

    getLatest(count = 20) {

        return this.news.slice(0, count);

    }

    clear() {

        this.news = [];

        this.emit("news:updated", []);

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    registerEvents() {

        if (!this.eventBus?.on) {

            return;

        }

        this.eventBus.on(

            "news:refresh",

            () => this.refresh()

        );

        this.eventBus.on(

            "news:search",

            query => this.search(query)

        );

        this.eventBus.on(

            "market:connected",

            () => this.refresh()

        );

    }

    emit(event, payload) {

        this.eventBus?.emit?.(

            event,

            payload

        );

    }

}

window.MarketNews = MarketNews;
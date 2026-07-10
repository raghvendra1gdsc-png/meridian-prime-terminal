/* ==========================================================
   JPMC PORTFOLIO TRACKER
   News Service

   Responsibilities
   - Fetch latest news
   - Search news
   - Symbol news
   - Category news
   - Caching
========================================================== */

"use strict";

class NewsService {

    constructor(options = {}) {

        this.baseUrl =
            options.baseUrl ?? "";

        this.apiKey =
            options.apiKey ?? "";

        this.fetchImpl =
            options.fetch ?? window.fetch.bind(window);

        this.cacheDuration =
            options.cacheDuration ?? 60000;

        this.cache =
            new Map();

    }

    /* ======================================================
       REQUEST
    ====================================================== */

    async request(endpoint, params = {}) {

        const url =
            new URL(
                endpoint,
                this.baseUrl || window.location.origin
            );

        Object.entries(params).forEach(([key, value]) => {

            if (

                value !== undefined &&

                value !== null

            ) {

                url.searchParams.set(key, value);

            }

        });

        if (this.apiKey) {

            url.searchParams.set(

                "apikey",

                this.apiKey

            );

        }

        const cacheKey = url.toString();

        const cached =
            this.cache.get(cacheKey);

        if (

            cached &&

            Date.now() - cached.timestamp <

            this.cacheDuration

        ) {

            return cached.data;

        }

        const response =

            await this.fetchImpl(

                cacheKey

            );

        if (!response.ok) {

            throw new Error(

                `HTTP ${response.status}`

            );

        }

        const data =
            await response.json();

        this.cache.set(cacheKey, {

            timestamp: Date.now(),

            data

        });

        return data;

    }

    /* ======================================================
       NEWS
    ====================================================== */

    async getLatestNews(limit = 25) {

        return this.request(

            "/news/latest",

            { limit }

        );

    }

    async searchNews(query) {

        return this.request(

            "/news/search",

            { q: query }

        );

    }

    async getSymbolNews(symbol, limit = 20) {

        return this.request(

            "/news/symbol",

            {

                symbol,

                limit

            }

        );

    }

    async getCategoryNews(category) {

        return this.request(

            "/news/category",

            {

                category

            }

        );

    }

    async getBreakingNews() {

        return this.request(

            "/news/breaking"

        );

    }

    /* ======================================================
       CACHE
    ====================================================== */

    clearCache() {

        this.cache.clear();

    }

    getCacheSize() {

        return this.cache.size;

    }

    /* ======================================================
       HEALTH
    ====================================================== */

    async ping() {

        try {

            await this.request("/health");

            return true;

        }

        catch {

            return false;

        }

    }

}

window.NewsService = NewsService;
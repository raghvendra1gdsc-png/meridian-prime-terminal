/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Economic Calendar Service

   Responsibilities
   - Fetch economic events
   - Filter by country
   - Filter by importance
   - Date range queries
   - Caching
========================================================== */

"use strict";

class EconomicCalendarService {

    constructor(options = {}) {

        this.baseUrl =
            options.baseUrl ?? "";

        this.apiKey =
            options.apiKey ?? "";

        this.fetchImpl =
            options.fetch ??
            window.fetch.bind(window);

        this.cacheDuration =
            options.cacheDuration ?? 60000;

        this.cache =
            new Map();

    }

    /* ======================================================
       REQUEST
    ====================================================== */

    async request(endpoint, params = {}) {

        const url = new URL(
            endpoint,
            this.baseUrl || window.location.origin
        );

        Object.entries(params).forEach(([key, value]) => {

            if (value !== undefined && value !== null) {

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
            await this.fetchImpl(cacheKey);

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
       EVENTS
    ====================================================== */

    async getToday() {

        return this.request(
            "/calendar/today"
        );

    }

    async getWeek() {

        return this.request(
            "/calendar/week"
        );

    }

    async getRange(startDate, endDate) {

        return this.request(
            "/calendar/range",
            {
                start: startDate,
                end: endDate
            }
        );

    }

    async getCountry(country) {

        return this.request(
            "/calendar/country",
            {
                country
            }
        );

    }

    async getImportance(level) {

        return this.request(
            "/calendar/importance",
            {
                level
            }
        );

    }

    async search(keyword) {

        return this.request(
            "/calendar/search",
            {
                q: keyword
            }
        );

    }

    /* ======================================================
       CACHE
    ====================================================== */

    clearCache() {

        this.cache.clear();

    }

    cacheSize() {

        return this.cache.size;

    }

    /* ======================================================
       HEALTH
    ====================================================== */

    async ping() {

        try {

            await this.request(
                "/health"
            );

            return true;

        }

        catch {

            return false;

        }

    }

}

window.EconomicCalendarService =
    EconomicCalendarService;
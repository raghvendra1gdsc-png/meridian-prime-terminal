/* ==========================================================
   JPMC PORTFOLIO TRACKER
   News Simulator
========================================================== */

"use strict";

class NewsSimulator {

    constructor(newsManager, options = {}) {

        this.newsManager = newsManager;

        this.interval = options.interval ?? 8000;

        this.timerId = null;

        this.running = false;

        this.sources = [

            "Bloomberg", "Reuters", "CNBC",
            "MarketWatch", "WSJ", "Financial Times"

        ];

        this.symbols = [

            "AAPL", "MSFT", "NVDA", "META",
            "BTCUSD", "TSLA", "AMZN", "GOOGL"

        ];

        this.categories = [

            "Markets", "Earnings", "Macro",
            "Crypto", "Technology"

        ];

        this.headlineTemplates = [

            "{symbol} shares rise on strong earnings outlook",
            "{symbol} falls after analyst downgrade",
            "Investors weigh {symbol} guidance ahead of Fed decision",
            "{symbol} announces new product line, stock reacts",
            "Market volatility hits {symbol} amid sector rotation",
            "{symbol} beats revenue expectations for the quarter",
            "Regulators scrutinize {symbol} over compliance concerns",
            "{symbol} rallies on positive economic data",
            "Analysts raise price target on {symbol}",
            "{symbol} slides as broader market sells off"

        ];

    }

    /* ======================================================
       START / STOP
    ====================================================== */

    start() {

        if (this.running) return;

        this.running = true;

        this.generate();

        this.timerId = setInterval(

            () => this.generate(),

            this.interval

        );

    }

    stop() {

        this.running = false;

        if (this.timerId) {

            clearInterval(this.timerId);

            this.timerId = null;

        }

    }

    /* ======================================================
       HELPERS
    ====================================================== */

    randomFrom(list) {

        return list[

            Math.floor(Math.random() * list.length)

        ];

    }

    /* ======================================================
       GENERATE ARTICLE
    ====================================================== */

    generate() {

        if (!this.newsManager || !this.newsManager.addArticle) {

            return;

        }

        const symbol = this.randomFrom(this.symbols);

        const template = this.randomFrom(this.headlineTemplates);

        const title = template.replace("{symbol}", symbol);

        const article = {

            id: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,

            title,

            description:

                `Simulated market commentary on ${symbol} for demonstration purposes.`,

            source: this.randomFrom(this.sources),

            category: this.randomFrom(this.categories),

            symbols: [symbol],

            publishedAt: Date.now(),

            url: null

        };

        if (typeof NewsSentiment !== "undefined") {

            article.sentimentData = NewsSentiment.analyze(article);

            article.sentiment = article.sentimentData.sentiment;

        }

        this.newsManager.addArticle(article);

    }

}

window.NewsSimulator = NewsSimulator;
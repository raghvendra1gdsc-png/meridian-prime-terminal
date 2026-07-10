/* ==========================================================
   JPMC PORTFOLIO TRACKER
   AI :: Command Interpreter
   Parses free-text user commands into structured intents
   that AIManager can route to the correct module.
========================================================== */

"use strict";

class CommandInterpreter {

    constructor(options = {}) {

        this.context = options.context || null;

        this.knownIndicators = options.indicators || [

            "RSI", "MACD", "ATR", "SMA", "EMA", "BOLLINGER",
            "STOCHASTIC", "ADX", "VWAP", "OBV", "SHARPE",
            "BETA", "VAR", "CVAR", "DRAWDOWN"

        ];

        this.intents = this.buildIntentTable();

    }

    /* ==========================================
       INTENT TABLE
       Each entry: { intent, pattern, extract }
    ========================================== */

    buildIntentTable() {

        return [

            {
                intent: "ANALYZE_SYMBOL",
                pattern: /^(analyze|look at|check)\s+([a-z.]{1,10})/i
            },

            {
                intent: "COMPARE_SYMBOLS",
                pattern: /^compare\s+([a-z.]{1,10})\s+(?:vs|and|to)\s+([a-z.]{1,10})/i
            },

            {
                intent: "OPTIMIZE_PORTFOLIO",
                pattern: /^(optimize|rebalance|diversify)\s*(portfolio)?/i
            },

            {
                intent: "PORTFOLIO_SUMMARY",
                pattern: /^(portfolio|holdings)\s*(summary|overview|review)?/i
            },

            {
                intent: "EXPLAIN_INDICATOR",
                pattern: /^(explain|what is|what's|define)\s+([a-z]{2,12})/i
            },

            {
                intent: "EXPLAIN_SIGNAL",
                pattern: /^(explain|why)\s+(signal|trade|alert)/i
            },

            {
                intent: "RISK_CHECK",
                pattern: /^(risk|exposure|var|drawdown)\s*(of|for|on)?\s*([a-z.]{1,10})?/i
            },

            {
                intent: "NEWS_CHECK",
                pattern: /^(news|headlines|sentiment)\s*(on|for|about)?\s*([a-z.]{1,10})?/i
            },

            {
                intent: "STRATEGY_BUILD",
                pattern: /^(build|generate|suggest|create)\s+(a\s+)?strategy/i
            },

            {
                intent: "TRADE_SIZE",
                pattern: /^(size|position size|how many shares)/i
            },

            {
                intent: "STOP_LOSS",
                pattern: /^(set|suggest|calc(ulate)?)\s*(a\s+)?(stop.?loss|take.?profit)/i
            },

            {
                intent: "MARKET_SUMMARY",
                pattern: /^(market|summarize market|summary)\s*(summary|overview)?$/i
            },

            {
                intent: "HELP",
                pattern: /^(help|what can you do|commands)/i
            }

        ];

    }

    /* ==========================================
       SYMBOL EXTRACTION
    ========================================== */

    extractSymbols(text) {

        const matches =
            text.match(/\b[A-Z]{1,6}(\.[A-Z]{1,2})?\b/g) || [];

        const stopwords = [
            "A", "I", "THE", "IS", "OF", "ON", "TO", "FOR",
            "AND", "VS", "MY", "SET", "BUY", "SELL"
        ];

        return [...new Set(

            matches.filter(sym => !stopwords.includes(sym))

        )];

    }

    /* ==========================================
       INDICATOR EXTRACTION
    ========================================== */

    extractIndicator(text) {

        const upper = text.toUpperCase();

        return this.knownIndicators.find(

            indicator => upper.includes(indicator)

        ) || null;

    }

    /* ==========================================
       NUMERIC PARAM EXTRACTION
       e.g. "risk 1%", "stop 5%", "150 shares"
    ========================================== */

    extractNumbers(text) {

        const numbers = {};

        const riskMatch = text.match(/risk\s*(\d+(\.\d+)?)\s*%/i);

        if (riskMatch) numbers.riskPercent = parseFloat(riskMatch[1]);

        const stopMatch = text.match(/stop\s*(loss)?\s*(\d+(\.\d+)?)\s*%?/i);

        if (stopMatch) numbers.stopValue = parseFloat(stopMatch[2]);

        const priceMatch = text.match(/(?:at|@)\s*\$?(\d+(\.\d+)?)/i);

        if (priceMatch) numbers.price = parseFloat(priceMatch[1]);

        const qtyMatch = text.match(/(\d+)\s*shares?/i);

        if (qtyMatch) numbers.quantity = parseInt(qtyMatch[1], 10);

        return numbers;

    }

    /* ==========================================
       MAIN PARSE
    ========================================== */

    parse(rawInput) {

        const text = (rawInput || "").trim();

        if (!text) {

            return this.buildResult("EMPTY", text);

        }

        for (const entry of this.intents) {

            if (entry.pattern.test(text)) {

                return this.buildResult(entry.intent, text);

            }

        }

        return this.buildResult("UNKNOWN", text);

    }

    /* ==========================================
       RESULT BUILDER
    ========================================== */

    buildResult(intent, text) {

        const symbols = this.extractSymbols(text);

        const contextSymbol =
            this.context ? this.context.getSymbol() : null;

        const result = {

            raw: text,

            intent,

            symbols,

            symbol: symbols[0] || contextSymbol || null,

            indicator: this.extractIndicator(text),

            numbers: this.extractNumbers(text),

            confidence: intent === "UNKNOWN" ? 0 : 1

        };

        return result;

    }

}

/* ==========================================================
   EXPORTS
========================================================== */

window.CommandInterpreter = CommandInterpreter;
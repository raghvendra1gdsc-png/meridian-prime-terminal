/* ==========================================================
   JPMC PORTFOLIO TRACKER
   AI :: Market Summarizer
   Produces concise market summaries from price series
   and indicator values.
========================================================== */

"use strict";

class MarketSummarizer {

    constructor(options = {}) {

        this.dataProvider = options.dataProvider || null;

    }

    /* ==========================================
       CORE ANALYSIS
       series: array of { close, volume, high, low } newest last
    ========================================== */

    summarize(symbol, series = [], indicators = {}) {

        if (!series || series.length < 2) {

            return {

                symbol,

                trend: "unknown",

                changePercent: 0,

                volatility: "n/a",

                volumeTrend: "n/a",

                notes: ["Insufficient price history to summarize."]

            };

        }

        const first = series[0].close;

        const last = series[series.length - 1].close;

        const changePercent = ((last - first) / first) * 100;

        const trend = this.classifyTrend(changePercent, indicators);

        const volatility = this.classifyVolatility(series);

        const volumeTrend = this.classifyVolume(series);

        const notes = this.buildNotes(symbol, series, indicators, changePercent);

        return {

            symbol,

            trend,

            changePercent,

            volatility,

            volumeTrend,

            notes

        };

    }

    /* ==========================================
       TREND CLASSIFICATION
    ========================================== */

    classifyTrend(changePercent, indicators) {

        if (indicators.sma50 && indicators.sma200) {

            if (indicators.sma50 > indicators.sma200 && changePercent > 0) {

                return "uptrend (golden cross bias)";

            }

            if (indicators.sma50 < indicators.sma200 && changePercent < 0) {

                return "downtrend (death cross bias)";

            }

        }

        if (changePercent > 2) return "strong uptrend";

        if (changePercent > 0.25) return "mild uptrend";

        if (changePercent < -2) return "strong downtrend";

        if (changePercent < -0.25) return "mild downtrend";

        return "range-bound";

    }

    /* ==========================================
       VOLATILITY CLASSIFICATION
       Uses simple std-dev of daily returns
    ========================================== */

    classifyVolatility(series) {

        const returns = [];

        for (let i = 1; i < series.length; i++) {

            const prev = series[i - 1].close;

            const curr = series[i].close;

            returns.push((curr - prev) / prev);

        }

        const mean =
            returns.reduce((sum, r) => sum + r, 0) / returns.length;

        const variance =
            returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) /
            returns.length;

        const stdDev = Math.sqrt(variance) * 100;

        if (stdDev > 3) return `elevated (${stdDev.toFixed(2)}%)`;

        if (stdDev > 1.5) return `moderate (${stdDev.toFixed(2)}%)`;

        return `low (${stdDev.toFixed(2)}%)`;

    }

    /* ==========================================
       VOLUME CLASSIFICATION
    ========================================== */

    classifyVolume(series) {

        const recent = series.slice(-5);

        const older = series.slice(-10, -5);

        if (!older.length) return "n/a";

        const avg = arr =>
            arr.reduce((sum, bar) => sum + (bar.volume || 0), 0) / arr.length;

        const recentAvg = avg(recent);

        const olderAvg = avg(older);

        if (!olderAvg) return "n/a";

        const delta = ((recentAvg - olderAvg) / olderAvg) * 100;

        if (delta > 20) return "surging";

        if (delta > 5) return "increasing";

        if (delta < -20) return "drying up";

        if (delta < -5) return "declining";

        return "steady";

    }

    /* ==========================================
       NOTES / CALLOUTS
    ========================================== */

    buildNotes(symbol, series, indicators, changePercent) {

        const notes = [];

        const last = series[series.length - 1];

        const high52 = Math.max(...series.map(bar => bar.high || bar.close));

        const low52 = Math.min(...series.map(bar => bar.low || bar.close));

        if (last.close >= high52 * 0.99) {

            notes.push(`${symbol} is trading near its recent high.`);

        }

        if (last.close <= low52 * 1.01) {

            notes.push(`${symbol} is trading near its recent low.`);

        }

        if (indicators.rsi !== undefined) {

            if (indicators.rsi > 70) {

                notes.push(`RSI at ${indicators.rsi.toFixed(1)} suggests overbought conditions.`);

            } else if (indicators.rsi < 30) {

                notes.push(`RSI at ${indicators.rsi.toFixed(1)} suggests oversold conditions.`);

            }

        }

        if (Math.abs(changePercent) > 5) {

            notes.push(`Move of ${changePercent.toFixed(2)}% over the period is notable.`);

        }

        if (!notes.length) {

            notes.push(`${symbol} is trading within a normal range with no significant callouts.`);

        }

        return notes;

    }

}

/* ==========================================================
   EXPORTS
========================================================== */

window.MarketSummarizer = MarketSummarizer;
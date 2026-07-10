/* ==========================================================
   JPMC PORTFOLIO TRACKER
   AI :: Signal Explainer
   Explains, in plain language, why a trading signal
   fired based on the indicator values behind it.
========================================================== */

"use strict";

class SignalExplainer {

    constructor(options = {}) {

        this.rules = options.rules || this.buildDefaultRules();

    }

    /* ==========================================
       DEFAULT RULES
       Each rule inspects indicator values and, if
       triggered, contributes a human-readable reason.
    ========================================== */

    buildDefaultRules() {

        return [

            {

                id: "rsi_oversold",

                test: ind => ind.rsi !== undefined && ind.rsi < 30,

                reason: ind =>
                    `RSI at ${ind.rsi.toFixed(1)} is below 30, indicating oversold conditions.`

            },

            {

                id: "rsi_overbought",

                test: ind => ind.rsi !== undefined && ind.rsi > 70,

                reason: ind =>
                    `RSI at ${ind.rsi.toFixed(1)} is above 70, indicating overbought conditions.`

            },

            {

                id: "macd_bull_cross",

                test: ind =>
                    ind.macd !== undefined &&
                    ind.macdSignal !== undefined &&
                    ind.macd > ind.macdSignal &&
                    ind.macdPrev !== undefined &&
                    ind.macdPrev <= ind.macdSignalPrev,

                reason: () =>
                    "MACD line crossed above the signal line, a bullish momentum shift."

            },

            {

                id: "macd_bear_cross",

                test: ind =>
                    ind.macd !== undefined &&
                    ind.macdSignal !== undefined &&
                    ind.macd < ind.macdSignal &&
                    ind.macdPrev !== undefined &&
                    ind.macdPrev >= ind.macdSignalPrev,

                reason: () =>
                    "MACD line crossed below the signal line, a bearish momentum shift."

            },

            {

                id: "golden_cross",

                test: ind =>
                    ind.sma50 !== undefined &&
                    ind.sma200 !== undefined &&
                    ind.sma50 > ind.sma200,

                reason: () =>
                    "The 50-day moving average is above the 200-day moving average (golden cross)."

            },

            {

                id: "death_cross",

                test: ind =>
                    ind.sma50 !== undefined &&
                    ind.sma200 !== undefined &&
                    ind.sma50 < ind.sma200,

                reason: () =>
                    "The 50-day moving average is below the 200-day moving average (death cross)."

            },

            {

                id: "price_above_upper_band",

                test: ind =>
                    ind.price !== undefined &&
                    ind.bollingerUpper !== undefined &&
                    ind.price > ind.bollingerUpper,

                reason: () =>
                    "Price has broken above the upper Bollinger Band, suggesting an extended move."

            },

            {

                id: "price_below_lower_band",

                test: ind =>
                    ind.price !== undefined &&
                    ind.bollingerLower !== undefined &&
                    ind.price < ind.bollingerLower,

                reason: () =>
                    "Price has broken below the lower Bollinger Band, suggesting an extended move."

            },

            {

                id: "volume_spike",

                test: ind =>
                    ind.volume !== undefined &&
                    ind.avgVolume !== undefined &&
                    ind.volume > ind.avgVolume * 1.5,

                reason: () =>
                    "Volume is running well above its recent average, adding conviction to the move."

            }

        ];

    }

    /* ==========================================
       EXPLAIN A SIGNAL
       signal: string label, e.g. "BUY", "SELL", "ALERT"
       indicators: object of current indicator values
    ========================================== */

    explain(symbol, signal, indicators = {}) {

        const reasons = this.rules

            .filter(rule => rule.test(indicators))

            .map(rule => rule.reason(indicators));

        const summary =
            reasons.length

                ? `${symbol} triggered a ${signal} signal based on ${reasons.length} confirming factor(s).`

                : `${symbol} triggered a ${signal} signal, but no standard rule explains it — review manually.`;

        return {

            symbol,

            signal,

            summary,

            reasons

        };

    }

    /* ==========================================
       ADD A CUSTOM RULE
    ========================================== */

    addRule(rule) {

        if (!rule || typeof rule.test !== "function") return;

        this.rules.push(rule);

    }

    removeRule(id) {

        this.rules = this.rules.filter(rule => rule.id !== id);

    }

}

/* ==========================================================
   EXPORTS
========================================================== */

window.SignalExplainer = SignalExplainer;
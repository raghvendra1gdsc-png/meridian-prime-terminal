/* ==========================================================
   JPMC PORTFOLIO TRACKER
   AI :: Manager
   Central coordinator. Routes interpreted commands to the
   correct advisor module, assembles the response through
   PromptEngine, and keeps ContextMemory in sync.
========================================================== */

"use strict";

class AIManager {

    constructor(options = {}) {

        /* ------------------------------
           DATA SOURCE
           Any object exposing:
             getPriceSeries(symbol) -> [{close,high,low,volume}]
             getIndicators(symbol)  -> {rsi, macd, sma50, ...}
             getHoldings()          -> [{symbol,sector,value,dailyReturns}]
             getNews(symbol)        -> [headline strings]
             getAccountValue()      -> number
             getBenchmarkReturns()  -> [returns]
        ------------------------------ */

        this.dataProvider = options.dataProvider || null;

        /* ------------------------------
           CORE MODULES
        ------------------------------ */

        this.context = options.context || new ContextMemory();

        this.interpreter =
            options.interpreter ||
            new CommandInterpreter({ context: this.context });

        this.promptEngine = options.promptEngine || new PromptEngine();

        /* ------------------------------
           ADVISOR MODULES
        ------------------------------ */

        this.marketSummarizer =
            options.marketSummarizer || new MarketSummarizer();

        this.newsAnalyzer = options.newsAnalyzer || new NewsAnalyzer();

        this.portfolioAdvisor =
            options.portfolioAdvisor || new PortfolioAdvisor();

        this.riskAdvisor = options.riskAdvisor || new RiskAdvisor();

        this.signalExplainer =
            options.signalExplainer || new SignalExplainer();

        this.strategyGenerator =
            options.strategyGenerator || new StrategyGenerator();

        this.tradeAssistant =
            options.tradeAssistant || new TradeAssistant();

        this.events = {};

        this.routes = this.buildRoutes();

    }

    /* ==========================================
       EVENT EMITTER
    ========================================== */

    on(event, callback) {

        if (!this.events[event]) this.events[event] = [];

        this.events[event].push(callback);

    }

    emit(event, payload = {}) {

        if (!this.events[event]) return;

        this.events[event].forEach(fn => fn(payload));

    }

    /* ==========================================
       ROUTE TABLE
       Maps CommandInterpreter intents to handlers
    ========================================== */

    buildRoutes() {

        return {

            ANALYZE_SYMBOL: cmd => this.handleAnalyzeSymbol(cmd),

            COMPARE_SYMBOLS: cmd => this.handleCompareSymbols(cmd),

            OPTIMIZE_PORTFOLIO: cmd => this.handlePortfolio(cmd),

            PORTFOLIO_SUMMARY: cmd => this.handlePortfolio(cmd),

            EXPLAIN_INDICATOR: cmd => this.handleExplainIndicator(cmd),

            EXPLAIN_SIGNAL: cmd => this.handleExplainSignal(cmd),

            RISK_CHECK: cmd => this.handleRiskCheck(cmd),

            NEWS_CHECK: cmd => this.handleNewsCheck(cmd),

            STRATEGY_BUILD: cmd => this.handleStrategyBuild(cmd),

            TRADE_SIZE: cmd => this.handleTradeSize(cmd),

            STOP_LOSS: cmd => this.handleStopLoss(cmd),

            MARKET_SUMMARY: cmd => this.handleAnalyzeSymbol(cmd),

            HELP: () => this.handleHelp(),

            UNKNOWN: cmd => this.handleUnknown(cmd),

            EMPTY: () => ({

                text: "Try a command like \"analyze AAPL\" or \"help\"."

            })

        };

    }

    /* ==========================================
       MAIN ENTRY POINT
    ========================================== */

    handle(rawInput) {

        const command = this.interpreter.parse(rawInput);

        if (command.symbol) {

            this.context.setSymbol(command.symbol);

        }

        const handler =

            this.routes[command.intent] || this.routes.UNKNOWN;

        let result;

        try {

            result = handler(command);

        } catch (error) {

            console.error("AIManager: handler failed.", error);

            result = {

                text: "Something went wrong processing that request."

            };

        }

        this.context.addInteraction({

            input: rawInput,

            intent: command.intent,

            symbol: command.symbol,

            response: result.text

        });

        this.emit("response", { command, result });

        return result;

    }

    /* ==========================================
       HANDLERS
    ========================================== */

    handleAnalyzeSymbol(cmd) {

        const symbol = cmd.symbol || this.context.getSymbol();

        if (!symbol) {

            return { text: "Which symbol would you like me to analyze?" };

        }

        const series = this.fetch("getPriceSeries", symbol) || [];

        const indicators = this.fetch("getIndicators", symbol) || {};

        const data = this.marketSummarizer.summarize(symbol, series, indicators);

        return {

            text: this.promptEngine.buildMarketSummary(data),

            data

        };

    }

    handleCompareSymbols(cmd) {

        if (cmd.symbols.length < 2) {

            return { text: "Give me two symbols to compare, e.g. \"compare AAPL vs MSFT\"." };

        }

        const [symbolA, symbolB] = cmd.symbols;

        const summaryA = this.handleAnalyzeSymbol({ symbol: symbolA });

        const summaryB = this.handleAnalyzeSymbol({ symbol: symbolB });

        return {

            text: `${summaryA.text}\n\n${summaryB.text}`,

            data: { a: summaryA.data, b: summaryB.data }

        };

    }

    handlePortfolio() {

        const holdings = this.fetch("getHoldings") || [];

        const data = this.portfolioAdvisor.review(holdings);

        return {

            text: this.promptEngine.buildPortfolioReport(data),

            data

        };

    }

    handleExplainIndicator(cmd) {

        const indicator = cmd.indicator || "that indicator";

        const explanations = this.indicatorGlossary();

        const text =

            explanations[indicator] ||

            `I don't have a canned explanation for "${indicator}" yet.`;

        return { text };

    }

    handleExplainSignal(cmd) {

        const symbol = cmd.symbol || this.context.getSymbol();

        if (!symbol) {

            return { text: "Which symbol's signal should I explain?" };

        }

        const indicators = this.fetch("getIndicators", symbol) || {};

        const signal = this.context.recall("lastSignal", "ALERT");

        const data = this.signalExplainer.explain(symbol, signal, indicators);

        return {

            text: this.promptEngine.buildSignalExplanation(data),

            data

        };

    }

    handleRiskCheck(cmd) {

        const symbol = cmd.symbol || this.context.getSymbol();

        if (!symbol) {

            return { text: "Which symbol should I run a risk check on?" };

        }

        const series = this.fetch("getPriceSeries", symbol) || [];

        const returns = this.toReturns(series);

        const benchmarkReturns = this.fetch("getBenchmarkReturns") || [];

        const data = this.riskAdvisor.analyze(symbol, returns, benchmarkReturns);

        return {

            text: this.promptEngine.buildRiskReport(data),

            data

        };

    }

    handleNewsCheck(cmd) {

        const symbol = cmd.symbol || this.context.getSymbol();

        if (!symbol) {

            return { text: "Which symbol's news should I check?" };

        }

        const headlines = this.fetch("getNews", symbol) || [];

        const data = this.newsAnalyzer.analyze(symbol, headlines);

        return {

            text: this.promptEngine.buildNewsDigest(data),

            data

        };

    }

    handleStrategyBuild(cmd) {

        const symbol = cmd.symbol || this.context.getSymbol() || "the portfolio";

        const indicators = this.fetch("getIndicators", symbol) || {};

        const available = Object.keys(indicators).length

            ? Object.keys(indicators).map(k => k.toUpperCase())

            : ["RSI", "MACD", "SMA"];

        const riskTolerance =

            this.context.recall("riskTolerance", "moderate");

        const data =
            this.strategyGenerator.generate(symbol, available, riskTolerance);

        return {

            text: this.promptEngine.buildStrategyReport(data),

            data

        };

    }

    handleTradeSize(cmd) {

        const symbol = cmd.symbol || this.context.getSymbol();

        const accountValue = this.fetch("getAccountValue") || 100000;

        const indicators = this.fetch("getIndicators", symbol) || {};

        const entry = cmd.numbers.price || indicators.price;

        const atr = indicators.atr || (entry ? entry * 0.02 : null);

        if (!symbol || !entry || !atr) {

            return {

                text: "I need a symbol and a current price/ATR to size a position."

            };

        }

        const plan = this.tradeAssistant.buildTradePlan({

            symbol,

            accountValue,

            entry,

            atr,

            riskPercent: cmd.numbers.riskPercent

        });

        return {

            text: this.promptEngine.buildTradePlan(plan),

            data: plan

        };

    }

    handleStopLoss(cmd) {

        const symbol = cmd.symbol || this.context.getSymbol();

        const indicators = this.fetch("getIndicators", symbol) || {};

        const entry = cmd.numbers.price || indicators.price;

        const atr = indicators.atr || (entry ? entry * 0.02 : null);

        if (!symbol || !entry || !atr) {

            return {

                text: "I need a symbol and a current price/ATR to suggest a stop."

            };

        }

        const stop = this.tradeAssistant.suggestStopLoss({ entry, atr });

        const target = this.tradeAssistant.suggestTakeProfit({ entry, stop });

        return {

            text:
                `Suggested stop for ${symbol}: $${stop.toFixed(2)} — ` +

                `suggested target: $${target.toFixed(2)}.`,

            data: { symbol, entry, stop, target }

        };

    }

    handleHelp() {

        return {

            text: this.promptEngine.buildHelpMessage([

                "analyze <symbol> — market summary for a symbol",

                "compare <symbol> vs <symbol> — side-by-side summary",

                "portfolio summary / optimize portfolio",

                "explain <indicator> — plain-English definition",

                "explain signal — why the last signal fired",

                "risk of <symbol> — VaR, CVaR, drawdown, beta, Sharpe",

                "news on <symbol> — sentiment digest",

                "build a strategy — suggests a rule set from available indicators",

                "size position — position sizing given risk %",

                "set stop loss — ATR-based stop/target suggestion"

            ])

        };

    }

    handleUnknown(cmd) {

        return {

            text:
                `I didn't understand "${cmd.raw}". Type "help" to see what I can do.`

        };

    }

    /* ==========================================
       DATA HELPERS
    ========================================== */

    fetch(method, ...args) {

        if (!this.dataProvider || typeof this.dataProvider[method] !== "function") {

            return null;

        }

        try {

            return this.dataProvider[method](...args);

        } catch (error) {

            console.warn(`AIManager: dataProvider.${method} failed.`, error);

            return null;

        }

    }

    toReturns(series) {

        const returns = [];

        for (let i = 1; i < series.length; i++) {

            const prev = series[i - 1].close;

            const curr = series[i].close;

            if (prev) returns.push((curr - prev) / prev);

        }

        return returns;

    }

    /* ==========================================
       INDICATOR GLOSSARY (for EXPLAIN_INDICATOR)
    ========================================== */

    indicatorGlossary() {

        return {

            RSI: "RSI (Relative Strength Index) measures the speed and magnitude of recent price moves on a 0-100 scale. Readings above 70 suggest overbought conditions; below 30 suggest oversold.",

            MACD: "MACD (Moving Average Convergence Divergence) tracks the relationship between two moving averages to signal momentum shifts via line crossovers.",

            ATR: "ATR (Average True Range) measures volatility by averaging the true range of price movement over a period — useful for setting stops.",

            SMA: "SMA (Simple Moving Average) is the unweighted average closing price over a set number of periods, used to identify trend direction.",

            EMA: "EMA (Exponential Moving Average) is similar to SMA but weights recent prices more heavily, making it more responsive to new information.",

            BOLLINGER: "Bollinger Bands plot a moving average with upper/lower bands at a set number of standard deviations, highlighting volatility and potential breakouts.",

            SHARPE: "The Sharpe Ratio measures risk-adjusted return: excess return over the risk-free rate divided by volatility.",

            BETA: "Beta measures how much a security moves relative to a benchmark; a beta above 1 implies more volatility than the market.",

            VAR: "Value at Risk (VaR) estimates the maximum expected loss over a given period at a chosen confidence level.",

            CVAR: "Conditional VaR (Expected Shortfall) estimates the average loss in the worst-case tail beyond the VaR threshold.",

            DRAWDOWN: "Drawdown measures the decline from a historical peak to a subsequent trough in portfolio or asset value."

        };

    }

}

/* ==========================================================
   EXPORTS
========================================================== */

window.AIManager = AIManager;
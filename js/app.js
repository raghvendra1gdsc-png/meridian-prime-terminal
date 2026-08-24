/* ==========================================================
Application Bootstrap
========================================================== */

"use strict";

class Application {

    constructor() {

        this.name = "JPMC Portfolio Tracker";
        this.version = "1.0.0";
        this.environment = "development";
        this.started = false;
        this.startTime = null;

        this.logger = null;
        this.config = null;
        this.cache = null;
        this.eventBus = null;
        this.workerPool = null;
        this.scheduler = null;
        this.orderBookWidget = null;

        this.authManager = null;
        this.sessionManager = null;
        this.permissionManager = null;
        this.marketDataService = null;
        this.newsService = null;
        this.webSocketService = null;
        this.economicCalendarService = null;
        this.historyEngine = null;
        this.candleStore = null;
        this.historyCache = null;
        this.indicatorRegistry = null;
        this.indicatorFactory = null;
        this.indicatorEngine = null;
        this.strategyRegistry = null;
        this.strategyFactory = null;
        this.strategyEngine = null;
        this.executionEngine = null;
        this.executionSimulator = null;
        this.orderManager = null;
        this.positionManager = null;
        this.tradeHistory = null;
        this.portfolioEngine = null;
        this.performanceEngine = null;
        this.optimizationEngine = null;
        this.riskEngine = null;
        this.scannerEngine = null;
        this.notificationManager = null;
        this.dashboard = null;
        this.chartsDashboard = null;
        this.portfolioDashboard = null;
        this.pnlDashboard = null;
        this.riskDashboard = null;
        this.performanceDashboard = null;
        this.heatmapDashboard = null;
        this.alertDashboard = null;
        this.layoutManager = null;
        this.workspaceManager = null;
        this.dragManager = null;
        this.resizeManager = null;
        this.chartControls = null;
        this.candlestickChart = null;
        this.clockWidget = null;
        this.alertWidget = null;
        this.statusBar = null;
        this.toolBar = null;
        this.terminal = null;
        this.commandBar = null;
        this.consoleBar = null;
        this.shortcuts = null;
        this.aiManager = null;
        this.copilot = null;
        this.commandInterpreter = null;
        this.contextMemory = null;
        this.promptEngine = null;
        this.tradeAssistant = null;
        this.portfolioAdvisor = null;
        this.riskAdvisor = null;
        this.newsManager = null;
        this.newsSimulator = null;
        this.newsFeed = null;
        this.newsAnalyzer = null;
        this.marketSummarizer = null;
        this.signalExplainer = null;
        this.strategyGenerator = null;

        this.modules = [];
        this.errors = [];
        this.isInitialized = false;

    }

    async bootstrap() {

        console.group("Application Bootstrap");
        console.log("Starting...", this.name, this.version);

        try {

            await this.initializeCore();
            await this.initializeWorkers();
            await this.initializeAuthentication();
            await this.initializeServices();
            await this.initializeMarket();
            await this.initializeHistory();
            await this.initializeIndicators();
            await this.initializeStrategies();
            await this.initializeExecution();
            await this.initializePortfolio();
            await this.initializeRisk();
            await this.initializeScanner();
            await this.initializeNotifications();
            await this.initializeDashboard();
            await this.initializeCharts();
            await this.initializeWidgets();
            await this.initializeLayouts();
            await this.initializeTerminal();
            await this.initializeAI();
            await this.initializeCommands();
            await this.initializeShortcuts();
            await this.start();

        }
        catch (error) {

            console.error("BOOTSTRAP FAILED", error);
            this.errors.push(error);

        }

        console.groupEnd();

    }

    /* ======================================================
       CORE
    ====================================================== */

    async initializeCore() {

        console.group("Core");
        await this.initializeConfig();
        await this.initializeLogger();
        await this.initializeCache();
        await this.initializeEventBus();
        await this.registerGlobalErrorHandlers();
        console.groupEnd();

    }

    async initializeConfig() {

        console.log("Loading Config...");

        if (typeof Config !== "undefined") {
            this.config = new Config();
        } else if (typeof window.Config !== "undefined") {
            this.config = new window.Config();
        } else {
            this.config = {};
        }

        this.modules.push("Config");

    }

    async initializeLogger() {

        console.log("Loading Logger...");

        if (typeof Logger !== "undefined") {
            this.logger = new Logger();
        }
        else if (window.Logger) {
            this.logger = new window.Logger();
        }
        else {
            this.logger = console;
        }

        this.logger.log?.("Logger Ready");
        this.modules.push("Logger");

    }

    async initializeCache() {

        console.log("Loading Cache...");

        if (typeof Cache !== "undefined") {
            this.cache = new Cache();
        }
        else if (window.Cache) {
            this.cache = new window.Cache();
        }
        else {
            this.cache = new Map();
        }

        this.modules.push("Cache");

    }

    async initializeEventBus() {

        console.log("Loading EventBus...");

        if (typeof EventBus !== "undefined") {
            this.eventBus = new EventBus();
        }
        else if (window.EventBus) {
            this.eventBus = new window.EventBus();
        }
        else {
            this.eventBus = {
                events: {},
                on(event, callback) {
                    this.events[event] ??= [];
                    this.events[event].push(callback);
                },
                emit(event, payload) {
                    if (!this.events[event]) return;
                    this.events[event].forEach(callback => callback(payload));
                }
            };
        }

        if (typeof window.publishEvent !== "function") {
            window.publishEvent = (event, payload) => {
                this.eventBus?.emit?.(event, payload);
            };
        }

        this.modules.push("EventBus");

    }

    async registerGlobalErrorHandlers() {

        console.log("Registering Error Handlers...");

        window.onerror = (message, source, line, column, error) => {

            console.error("[Application Error]", message, source, line, column, error);
            this.errors.push({ message, source, line, column, error });

            if (this.eventBus && this.eventBus.emit) {
                this.eventBus.emit("application:error", error);
            }

        };

        window.onunhandledrejection = event => {

            console.error("[Unhandled Promise]", event.reason);
            this.errors.push(event.reason);

            if (this.eventBus && this.eventBus.emit) {
                this.eventBus.emit("application:promiseError", event.reason);
            }

        };

        this.modules.push("GlobalErrorHandlers");

    }

    registerModule(name, instance) {
        this[name] = instance;
        this.modules.push(name);
    }

    getModule(name) {
        return this[name];
    }

    hasModule(name) {
        return !!this[name];
    }

    checkCoreHealth() {
        return {
            config: !!this.config,
            logger: !!this.logger,
            cache: !!this.cache,
            eventBus: !!this.eventBus,
            modulesLoaded: this.modules.length,
            errors: this.errors.length
        };
    }

    /* ======================================================
       WORKERS
    ====================================================== */

    async initializeWorkers() {

        console.group("Workers");
        await this.initializeWorkerPool();
        await this.initializeScheduler();
        console.groupEnd();

    }

    async initializeWorkerPool() {

        console.log("Loading WorkerPool...");

        if (typeof WorkerPool !== "undefined") {
            this.workerPool = new WorkerPool();
        }
        else if (window.WorkerPool) {
            this.workerPool = new window.WorkerPool();
        }
        else {
            this.workerPool = {
                workers: [],
                execute(task) {
                    console.warn("WorkerPool unavailable. Running synchronously.");
                    return Promise.resolve(task());
                }
            };
        }

        this.registerModule("workerPool", this.workerPool);

    }

    async initializeScheduler() {

        console.log("Loading Scheduler...");

        if (typeof Scheduler !== "undefined") {
            this.scheduler = new Scheduler();
        }
        else if (window.Scheduler) {
            this.scheduler = new window.Scheduler();
        }
        else {
            this.scheduler = {
                jobs: [],
                every(interval, callback) {
                    const id = setInterval(callback, interval);
                    this.jobs.push(id);
                    return id;
                },
                clear(id) {
                    clearInterval(id);
                }
            };
        }

        this.registerModule("scheduler", this.scheduler);

    }

    /* ======================================================
       AUTHENTICATION
    ====================================================== */

    async initializeAuthentication() {

        console.group("Authentication");
        await this.initializeUser();
        await this.initializePermissions();
        await this.initializeSession();
        await this.initializeAuthManager();
        console.groupEnd();

    }

    async initializeUser() {

        console.log("Loading User...");

        if (typeof User !== "undefined") {
            this.user = new User();
        }
        else if (window.User) {
            this.user = new window.User();
        }
        else {
            this.user = { username: "guest", role: "viewer" };
        }

        this.registerModule("user", this.user);

    }

    async initializePermissions() {

        console.log("Loading Permission Manager...");

        if (typeof Permission !== "undefined") {
            this.permissionManager = new Permission();
        }
        else if (window.Permission) {
            this.permissionManager = new window.Permission();
        }
        else {
            this.permissionManager = { hasPermission() { return true; } };
        }

        this.registerModule("permissionManager", this.permissionManager);

    }

    async initializeSession() {

        console.log("Loading Session...");

        if (typeof SessionManager !== "undefined") {
            this.sessionManager = new SessionManager();
        }
        else if (window.SessionManager) {
            this.sessionManager = new window.SessionManager();
        }
        else {
            this.sessionManager = {
                start() {
                    console.warn("SessionManager unavailable.");
                }
            };
        }

        if (this.sessionManager.start) {
            this.sessionManager.start();
        }

        this.registerModule("sessionManager", this.sessionManager);

    }

    async initializeAuthManager() {

        console.log("Loading AuthManager...");

        if (typeof AuthManager !== "undefined") {
            this.authManager = new AuthManager({
                user: this.user,
                session: this.sessionManager,
                permissions: this.permissionManager
            });
        }
        else if (window.AuthManager) {
            this.authManager = new window.AuthManager({
                user: this.user,
                session: this.sessionManager,
                permissions: this.permissionManager
            });
        }
        else {
            this.authManager = {
                login() { console.warn("AuthManager unavailable."); },
                logout() {},
                currentUser() { return null; }
            };
        }

        this.registerModule("authManager", this.authManager);

    }

    checkRuntimeHealth() {
        return {
            workerPool: !!this.workerPool,
            scheduler: !!this.scheduler,
            auth: !!this.authManager,
            session: !!this.sessionManager,
            permissions: !!this.permissionManager,
            user: !!this.user
        };
    }

    /* ======================================================
       SERVICES
    ====================================================== */

    async initializeServices() {

        console.group("Services");
        await this.initializeMarketDataService();
        await this.initializeMarketSimulator();
        await this.initializeWebSocketService();
        await this.initializeNewsService();
        await this.initializeNewsManager();
        await this.initializeNewsSimulator();
        await this.initializeEconomicCalendarService();
        console.groupEnd();

    }

    async initializeMarketDataService() {

        console.log("Loading MarketDataService...");

        if (window.marketDataService) {
            this.marketDataService = window.marketDataService;
        }
        else if (typeof MarketDataService !== "undefined") {
            this.marketDataService = new MarketDataService();
            window.marketDataService = this.marketDataService;
        }
        else if (window.MarketDataService) {
            this.marketDataService = new window.MarketDataService();
            window.marketDataService = this.marketDataService;
        }
        else {
            this.marketDataService = {
                processMessage() {},
                getQuote() { return null; },
                getAllQuotes() { return []; }
            };
        }

        this.registerModule("marketDataService", this.marketDataService);

        if (typeof window.getAsset !== "function") {
            window.getAsset = symbol => {
                const quote = this.marketDataService?.getQuote?.(symbol);
                return quote ? { symbol, price: quote.price } : null;
            };
        }

    }

    async initializeMarketSimulator() {

        console.log("Loading MarketSimulator...");

        if (window.marketSimulator) {
            this.marketSimulator = window.marketSimulator;
        }
        else if (typeof MarketSimulator !== "undefined") {
            this.marketSimulator = new MarketSimulator(this.marketDataService);
            window.marketSimulator = this.marketSimulator;
        }
        else if (window.MarketSimulator) {
            this.marketSimulator = new window.MarketSimulator(this.marketDataService);
            window.marketSimulator = this.marketSimulator;
        }
        else {
            console.warn("MarketSimulator not found.");
            return;
        }

        this.marketSimulator.start();
        this.registerModule("marketSimulator", this.marketSimulator);

    }

    async initializeWebSocketService() {

        console.log("Loading WebSocketService...");

        if (typeof WebSocketService !== "undefined") {
            this.webSocketService = new WebSocketService();
        }
        else if (window.WebSocketService) {
            this.webSocketService = new window.WebSocketService();
        }
        else {
            this.webSocketService = { connect() {}, send() {}, close() {} };
        }

        this.registerModule("webSocketService", this.webSocketService);

    }

    async initializeNewsService() {

        console.log("Loading NewsService...");

        if (typeof NewsService !== "undefined") {
            this.newsService = new NewsService();
        }
        else if (window.NewsService) {
            this.newsService = new window.NewsService();
        }
        else {
            this.newsService = {
                initialize() { console.warn("NewsService unavailable."); },
                getLatest() { return []; }
            };
        }

        if (this.newsService.initialize) {
            await this.newsService.initialize();
        }

        this.registerModule("newsService", this.newsService);

    }

    async initializeNewsManager() {

        console.log("Loading NewsManager...");

        if (typeof NewsManager !== "undefined") {
            this.newsManager = new NewsManager(this.newsService);
        }
        else if (window.NewsManager) {
            this.newsManager = new window.NewsManager(this.newsService);
        }
        else {
            this.newsManager = {
                addArticle() {},
                addArticles() {},
                latest() { return []; }
            };
        }

        if (this.newsManager.initialize) {
            await this.newsManager.initialize();
        }

        this.registerModule("newsManager", this.newsManager);

    }

    async initializeNewsSimulator() {

        console.log("Loading NewsSimulator...");

        if (!this.newsManager) return;

        if (typeof NewsSimulator !== "undefined") {
            this.newsSimulator = new NewsSimulator(this.newsManager);
        }
        else if (window.NewsSimulator) {
            this.newsSimulator = new window.NewsSimulator(this.newsManager);
        }
        else {
            console.warn("NewsSimulator not found.");
            return;
        }

        this.newsSimulator.start();
        this.registerModule("newsSimulator", this.newsSimulator);

    }

    async initializeEconomicCalendarService() {

        console.log("Loading EconomicCalendarService...");

        if (typeof EconomicCalendarService !== "undefined") {
            this.economicCalendarService = new EconomicCalendarService();
        }
        else if (window.EconomicCalendarService) {
            this.economicCalendarService = new window.EconomicCalendarService();
        }
        else {
            this.economicCalendarService = {
                initialize() { console.warn("EconomicCalendarService unavailable."); },
                getEvents() { return []; }
            };
        }

        if (this.economicCalendarService.initialize) {
            await this.economicCalendarService.initialize();
        }

        this.registerModule("economicCalendarService", this.economicCalendarService);

    }

    async initializeMarket() {

        if (this.marketDataService && this.marketDataService.subscribe) {
        this.marketDataService.subscribe("market:*", data => {
            this.eventBus.emit("market:update", data);
        });
    }

        console.group("Market");

        if (this.marketDataService && this.marketDataService.subscribe) {
            this.marketDataService.subscribe("market:*", data => {
                if (this.eventBus && this.eventBus.emit) {
                    this.eventBus.emit("market:update", data);
                }
            });
        }

        if (this.webSocketService && this.webSocketService.connect) {
            console.log("Market WebSocket Ready");
        }

        console.groupEnd();

    }

    checkServiceHealth() {
        return {
            marketData: !!this.marketDataService,
            websocket: !!this.webSocketService,
            news: !!this.newsService,
            economicCalendar: !!this.economicCalendarService
        };
    }

    /* ======================================================
       HISTORY
    ====================================================== */

    async initializeHistory() {

        console.group("History");
        await this.initializeHistoryEngine();
        await this.initializeCandleStore();
        await this.initializeHistoryCache();
        console.groupEnd();

    }

    async initializeHistoryEngine() {

        console.log("Loading HistoryEngine...");

        if (typeof HistoryEngine !== "undefined") {
            this.historyEngine = new HistoryEngine();
        }
        else if (window.HistoryEngine) {
            this.historyEngine = new window.HistoryEngine();
        }
        else {
            this.historyEngine = {
                initialize() { console.warn("HistoryEngine unavailable."); },
                load() { return []; }
            };
        }

        if (this.historyEngine.initialize) {
            await this.historyEngine.initialize();
        }

        this.registerModule("historyEngine", this.historyEngine);

    }

    async initializeCandleStore() {

        console.log("Loading CandleStore...");

        if (typeof CandleStore !== "undefined") {
            this.candleStore = new CandleStore();
        }
        else if (window.CandleStore) {
            this.candleStore = new window.CandleStore();
        }
        else {
            this.candleStore = {
                candles: [],
                add(candle) { this.candles.push(candle); },
                getAll() { return this.candles; }
            };
        }

        this.registerModule("candleStore", this.candleStore);

    }

    async initializeHistoryCache() {

        console.log("Loading History Cache...");

        if (typeof HistoryCache !== "undefined") {
            this.historyCache = new HistoryCache();
        }
        else if (window.HistoryCache) {
            this.historyCache = new window.HistoryCache();
        }
        else {
            this.historyCache = new Map();
        }

        this.registerModule("historyCache", this.historyCache);

    }

    /* ======================================================
       INDICATORS
    ====================================================== */

    async initializeIndicators() {

        console.group("Indicators");
        await this.initializeIndicatorRegistry();
        await this.initializeIndicatorFactory();
        await this.initializeIndicatorEngine();
        console.groupEnd();

    }

    async initializeIndicatorRegistry() {

        console.log("Loading IndicatorRegistry...");

        if (typeof IndicatorRegistry !== "undefined") {
            this.indicatorRegistry = new IndicatorRegistry();
        }
        else if (window.IndicatorRegistry) {
            this.indicatorRegistry = new window.IndicatorRegistry();
        }
        else {
            this.indicatorRegistry = {
                indicators: {},
                register(name, indicator) { this.indicators[name] = indicator; },
                get(name) { return this.indicators[name]; }
            };
        }

        this.registerModule("indicatorRegistry", this.indicatorRegistry);

    }

    async initializeIndicatorFactory() {

        console.log("Loading IndicatorFactory...");

        if (typeof IndicatorFactory !== "undefined") {
            this.indicatorFactory = new IndicatorFactory(this.indicatorRegistry);
        }
        else if (window.IndicatorFactory) {
            this.indicatorFactory = new window.IndicatorFactory(this.indicatorRegistry);
        }
        else {
            this.indicatorFactory = { create() { return null; } };
        }

        this.registerModule("indicatorFactory", this.indicatorFactory);

    }

    async initializeIndicatorEngine() {

    console.log("Loading IndicatorEngine...");

    if (typeof IndicatorEngine !== "undefined") {

        this.indicatorEngine = new IndicatorEngine({
            registry: this.indicatorRegistry,
            factory: this.indicatorFactory,
            eventBus: null // app.js owns the emit; avoid double-firing indicator:update
        });

    }
    else if (window.IndicatorEngine) {

        this.indicatorEngine = new window.IndicatorEngine({
            registry: this.indicatorRegistry,
            factory: this.indicatorFactory,
            eventBus: null
        });

    }
    else {

        this.indicatorEngine = { calculate() { return {}; } };

    }

    this.registerDefaultIndicator();

    this.registerModule("indicatorEngine", this.indicatorEngine);

}

registerDefaultIndicator() {

    if (!this.indicatorEngine || !this.indicatorEngine.addIndicator) return;

    const sma = {

        period: 10,
        enabled: true,

        isEnabled() {
            return this.enabled;
        },

        calculate(candles) {

            if (!Array.isArray(candles) || candles.length === 0) return null;

            const closes = candles
                .slice(-this.period)
                .map(c => c.close)
                .filter(v => typeof v === "number");

            if (!closes.length) return null;

            const sma = closes.reduce((a, b) => a + b, 0) / closes.length;
            const lastPrice = closes[closes.length - 1];

            return {
                sma: Number(sma.toFixed(4)),
                lastPrice,
                aboveSma: lastPrice > sma
            };

        }

    };

    const rsi = {

        period: 14,
        enabled: true,

        isEnabled() {
            return this.enabled;
        },

        calculate(candles) {

            if (!Array.isArray(candles) || candles.length < this.period + 1) return null;

            const closes = candles
                .slice(-(this.period + 1))
                .map(c => c.close)
                .filter(v => typeof v === "number");

            if (closes.length < this.period + 1) return null;

            let gains = 0;
            let losses = 0;

            for (let i = 1; i < closes.length; i++) {

                const diff = closes[i] - closes[i - 1];

                if (diff >= 0) gains += diff;
                else losses += Math.abs(diff);

            }

            const avgGain = gains / this.period;
            const avgLoss = losses / this.period;

            if (avgLoss === 0) {
                return { rsi: 100 };
            }

            const rs = avgGain / avgLoss;
            const rsiValue = 100 - (100 / (1 + rs));

            return { rsi: Number(rsiValue.toFixed(2)) };

        }

    };

    this.indicatorEngine.addIndicator("sma-10", sma);
    this.indicatorEngine.addIndicator("rsi-14", rsi);

}
    /* ======================================================
       STRATEGIES
    ====================================================== */

    async initializeStrategies() {

    console.group("Strategies");
    await this.initializeStrategyRegistry();
    await this.initializeStrategyFactory();
    await this.initializeStrategyEngine();
    await this.registerDefaultStrategy();
    await this.connectIndicatorPipeline();
    await this.connectStrategyPipeline();
    console.groupEnd();

}

async registerDefaultStrategy() {

    if (!this.strategyEngine || !this.strategyEngine.addStrategy) return;

    const momentumStrategy = {

        name: "MomentumWatch",
        enabled: true,

        isEnabled() {
            return this.enabled;
        },

        analyze({ data }) {

            if (!data || typeof data.price !== "number" || !data.symbol) return null;

            const symbol = data.symbol;

            this._lastPrices = this._lastPrices || {};

            const prev = this._lastPrices[symbol];
            this._lastPrices[symbol] = data.price;

            if (prev == null) return null;

            const pctChange = ((data.price - prev) / prev) * 100;

            if (Math.abs(pctChange) < 0.1) return null;

            const sma = data.indicators?.["sma-10"];

            return {
                symbol,
                direction: pctChange > 0 ? "BUY" : "SELL",
                strength: Math.abs(pctChange),
                price: data.price,
                pctChange: Number(pctChange.toFixed(3)),
                aboveSma: sma?.aboveSma ?? null
            };

        }

    };

    this.strategyEngine.addStrategy("momentum-watch", momentumStrategy);

} 

    async initializeStrategyRegistry() {

        console.log("Loading StrategyRegistry...");

        if (typeof StrategyRegistry !== "undefined") {
            this.strategyRegistry = new StrategyRegistry();
        }
        else if (window.StrategyRegistry) {
            this.strategyRegistry = new window.StrategyRegistry();
        }
        else {
            this.strategyRegistry = {
                strategies: {},
                register(name, strategy) { this.strategies[name] = strategy; },
                get(name) { return this.strategies[name]; },
                getAll() { return Object.values(this.strategies); }
            };
        }

        this.registerModule("strategyRegistry", this.strategyRegistry);

    }

    async initializeStrategyFactory() {

        console.log("Loading StrategyFactory...");

        if (typeof StrategyFactory !== "undefined") {
            this.strategyFactory = new StrategyFactory(this.strategyRegistry);
        }
        else if (window.StrategyFactory) {
            this.strategyFactory = new window.StrategyFactory(this.strategyRegistry);
        }
        else {
            this.strategyFactory = { create() { return null; } };
        }

        this.registerModule("strategyFactory", this.strategyFactory);

    }

    async initializeStrategyEngine() {

        console.log("Loading StrategyEngine...");

        if (typeof StrategyEngine !== "undefined") {
            this.strategyEngine = new StrategyEngine({
                registry: this.strategyRegistry,
                factory: this.strategyFactory,
                indicators: this.indicatorEngine,
                candleStore: this.candleStore,
                eventBus: this.eventBus
            });
        }
        else if (window.StrategyEngine) {
            this.strategyEngine = new window.StrategyEngine({
                registry: this.strategyRegistry,
                factory: this.strategyFactory,
                indicators: this.indicatorEngine,
                candleStore: this.candleStore,
                eventBus: this.eventBus
            });
        }
        else {
            this.strategyEngine = { evaluate() { return []; } };
        }

        this.registerModule("strategyEngine", this.strategyEngine);

    }

    async connectIndicatorPipeline() {

    if (!this.eventBus) return;

    this.eventBus.on("market:update", marketData => {

        if (!marketData || !marketData.symbol) return;

        const candle = {
            time: marketData.timestamp,
            open: marketData.price,
            high: marketData.price,
            low: marketData.price,
            close: marketData.price,
            volume: marketData.volume
        };

        if (this.candleStore && this.candleStore.add) {
            this.candleStore.add(marketData.symbol, "tick", candle);
        }

        
    });

}
    async connectStrategyPipeline() {

    if (!this.eventBus) return;

    this.eventBus.on("indicator:update", indicators => {

        if (!this.strategyEngine || !this.strategyEngine.process) return;

        const results = this.strategyEngine.process(indicators);

        if (results && results.length) {

            const signals = results
                .map(r => r.output)
                .filter(Boolean);

            if (signals.length) {
                this.eventBus.emit("strategy:signals", signals);
            }

        }

    });

}

    checkAnalyticsHealth() {
        return {
            history: !!this.historyEngine,
            candles: !!this.candleStore,
            indicators: !!this.indicatorEngine,
            strategies: !!this.strategyEngine,
            indicatorRegistry: !!this.indicatorRegistry,
            strategyRegistry: !!this.strategyRegistry
        };
    }

    /* ======================================================
       EXECUTION
    ====================================================== */

    async initializeExecution() {

        console.group("Execution");
        await this.initializeExecutionEngine();
        await this.initializeExecutionSimulator();
        await this.initializeOrderManager();
        this.seedDemoOrdersWhenReady();
        console.groupEnd();

    }

    seedDemoOrdersWhenReady() {

        if (typeof placeOrder !== "function") return;

        const demoOrders = [
            { symbol: "AAPL", side: "BUY", type: "MARKET", quantity: 10 },
            { symbol: "MSFT", side: "BUY", type: "MARKET", quantity: 8 },
            { symbol: "NVDA", side: "BUY", type: "MARKET", quantity: 5 },
            { symbol: "AMZN", side: "BUY", type: "MARKET", quantity: 6 }
        ];

        let seeded = false;

        const tryToSeed = () => {

            if (seeded) return true;

            const ready = demoOrders.some(o =>
                typeof getAsset === "function" && getAsset(o.symbol)
            );

            if (!ready) return false;

            demoOrders.forEach(o => {
                if (typeof getAsset === "function" && getAsset(o.symbol)) {
                    placeOrder(o);
                }
            });

            seeded = true;
            return true;

        };

        if (tryToSeed()) return;

        const poll = setInterval(() => {
            if (tryToSeed()) clearInterval(poll);
        }, 300);

    }

    async initializeExecutionEngine() {

        console.log("Loading ExecutionEngine...");

        if (typeof ExecutionEngine !== "undefined") {
            this.executionEngine = new ExecutionEngine({
                eventBus: this.eventBus,
                marketData: this.marketDataService
            });
        }
        else if (window.ExecutionEngine) {
            this.executionEngine = new window.ExecutionEngine({
                eventBus: this.eventBus,
                marketData: this.marketDataService
            });
        }
        else {
            this.executionEngine = {
                execute(signal) {
                    console.warn("ExecutionEngine unavailable.");
                    return signal;
                }
            };
        }

        this.registerModule("executionEngine", this.executionEngine);

    }

    async initializeExecutionSimulator() {

        console.log("Loading ExecutionSimulator...");

        if (typeof ExecutionSimulator !== "undefined") {
            this.executionSimulator = new ExecutionSimulator({ eventBus: this.eventBus });
        }
        else if (window.ExecutionSimulator) {
            this.executionSimulator = new window.ExecutionSimulator({ eventBus: this.eventBus });
        }
        else {
            this.executionSimulator = { simulate(order) { return order; } };
        }

        this.registerModule("executionSimulator", this.executionSimulator);

    }

    async initializeOrderManager() {

        console.log("Loading OrderManager...");

        if (typeof OrderManager !== "undefined") {
            this.orderManager = OrderManager;
        }
        else if (window.OrderManager) {
            this.orderManager = window.OrderManager;
        }
        else {
            this.orderManager = { submit(order) { return order; } };
        }

        this.registerModule("orderManager", this.orderManager);

    }

    async connectExecutionPipeline() {

    if (!this.eventBus) return;

    this._lastAutoTrade = this._lastAutoTrade || {};
    const cooldownMs = 8000;

    this.eventBus.on("strategy:signals", signals => {

        if (!signals) return;

        const list = Array.isArray(signals) ? signals : [signals];

        list.forEach(signal => {

            if (!signal || !signal.symbol || !signal.direction) return;

            const now = Date.now();
            const last = this._lastAutoTrade[signal.symbol] || 0;

            if (now - last < cooldownMs) return;

            if (typeof placeOrder !== "function") return;

            const order = placeOrder({
                symbol: signal.symbol,
                side: signal.direction,
                type: "MARKET",
                quantity: 1
            });

            if (order) {

                this._lastAutoTrade[signal.symbol] = now;

                this.eventBus.emit("execution:order", order);

                if (this.liveDashboard && this.liveDashboard.aiSay) {
                    this.liveDashboard.aiSay(
                        `Strategy signal: ${signal.direction} ${signal.symbol} (${signal.pctChange}% move) — auto-order placed.`
                    );
                }

            }

        });

    });

}

    checkExecutionHealth() {
        return {
            executionEngine: !!this.executionEngine,
            executionSimulator: !!this.executionSimulator,
            orderManager: !!this.orderManager
        };
    }

    /* ======================================================
       PORTFOLIO
    ====================================================== */

    async initializePositionManager() {

        console.log("Loading PositionManager...");

        if (typeof PositionManager !== "undefined") {
            this.positionManager = new PositionManager({
                eventBus: this.eventBus,
                orderManager: this.orderManager
            });
        }
        else if (window.PositionManager) {
            this.positionManager = new window.PositionManager({
                eventBus: this.eventBus,
                orderManager: this.orderManager
            });
        }
        else {
            this.positionManager = { update() {}, getPositions() { return []; } };
        }

        this.registerModule("positionManager", this.positionManager);

    }

    async initializeTradeHistory() {

        console.log("Loading TradeHistory...");

        if (typeof TradeHistory !== "undefined") {
            this.tradeHistory = new TradeHistory({ eventBus: this.eventBus });
        }
        else if (window.TradeHistory) {
            this.tradeHistory = new window.TradeHistory({ eventBus: this.eventBus });
        }
        else {
            this.tradeHistory = {
                trades: [],
                add(trade) { this.trades.push(trade); },
                getAll() { return this.trades; }
            };
        }

        this.registerModule("tradeHistory", this.tradeHistory);

    }

    async initializePortfolio() {

        console.group("Portfolio");
        await this.initializePositionManager();
        await this.initializeTradeHistory();
        await this.initializePortfolioEngine();
        await this.initializePerformanceEngine();
        await this.initializeOptimizationEngine();
        await this.connectExecutionPipeline();
        await this.connectPortfolioPipeline();
        console.groupEnd();

    }

    async initializePortfolioEngine() {

        console.log("Loading PortfolioEngine...");

        if (typeof PortfolioEngine !== "undefined") {
            this.portfolioEngine = PortfolioEngine;
        }
        else if (window.PortfolioEngine) {
            this.portfolioEngine = window.PortfolioEngine;
        }
        else {
            this.portfolioEngine = { update() {}, getPortfolio: () => ({}) };
        }

        if (typeof initializePortfolio === "function") {
            initializePortfolio();
        }
        else if (typeof window.initializePortfolio === "function") {
            window.initializePortfolio();
        }

        this.registerModule("portfolioEngine", this.portfolioEngine);

    }

    async initializePerformanceEngine() {

        console.log("Loading Performance Engine...");

        this.performanceEngine = { calculate() { return {}; } };

        this.registerModule("performanceEngine", this.performanceEngine);

    }

    async initializeOptimizationEngine() {

        console.log("Loading Portfolio Optimization...");

        this.optimizationEngine = { optimize() { return []; } };

        this.registerModule("optimizationEngine", this.optimizationEngine);

    }

    async connectPortfolioPipeline() {

        if (!this.eventBus) return;

        const handleOrderEvent = order => {

            if (this.positionManager && this.positionManager.update) {
                this.positionManager.update(order);
            }

            if (this.tradeHistory && this.tradeHistory.add) {
                this.tradeHistory.add(order);
            }

            if (this.portfolioEngine && this.portfolioEngine.update) {
                this.portfolioEngine.update();
            }

            this.eventBus.emit(
                "portfolio:updated",
                this.portfolioEngine?.getPortfolio?.() ?? {}
            );

        };

        // Real execution pipeline (strategy-driven orders)
        this.eventBus.on("execution:order", handleOrderEvent);

        // Bridge: OrderManager (used by seeded/manual orders) emits
        // "order:filled", not "execution:order" — route it through
        // the same handler so PORTFOLIO/RISK/ALERTS stay in sync.
        this.eventBus.on("order:filled", handleOrderEvent);

    }

    checkPortfolioHealth() {
        return {
            portfolioEngine: !!this.portfolioEngine,
            positionManager: !!this.positionManager,
            tradeHistory: !!this.tradeHistory,
            performanceEngine: !!this.performanceEngine,
            optimizationEngine: !!this.optimizationEngine
        };
    }

    /* ======================================================
       RISK
    ====================================================== */

    async initializeRisk() {

        console.group("Risk");
        await this.initializeRiskEngine();
        await this.connectRiskPipeline();
        console.groupEnd();

    }

    async initializeRiskEngine() {

        console.log("Loading RiskEngine...");

        if (typeof RiskEngine !== "undefined") {

            this.riskEngine = RiskEngine;

            if (typeof initializeRiskEngine === "function") {
                initializeRiskEngine();
            }

        } else if (window.RiskEngine) {

            this.riskEngine = window.RiskEngine;

            if (typeof window.initializeRiskEngine === "function") {
                window.initializeRiskEngine();
            }

        } else {

            this.riskEngine = { calculate() { return {}; } };

        }

        this.registerModule("riskEngine", this.riskEngine);

    }

    async connectRiskPipeline() {

        if (!this.eventBus) return;

        this.eventBus.on("portfolio:updated", portfolio => {

            if (this.riskEngine && this.riskEngine.calculate) {
                const risk = this.riskEngine.calculate(portfolio);
                this.eventBus.emit("risk:updated", risk);
            }

        });

    }

    /* ======================================================
       SCANNER
    ====================================================== */

    async initializeScanner() {

    console.group("Scanner");
    await this.initializeScannerEngine();
    await this.connectScannerPipeline();
    console.groupEnd();

}

async initializeScannerEngine() {

    console.log("Loading ScannerEngine...");

    if (typeof ScannerEngine !== "undefined") {
        this.scannerEngine = new ScannerEngine({
            eventBus: this.eventBus,
            marketDataService: this.marketDataService
        });
    }
    else if (window.ScannerEngine) {
        this.scannerEngine = new window.ScannerEngine({
            eventBus: this.eventBus,
            marketDataService: this.marketDataService
        });
    }
    else {
        this.scannerEngine = { scan() { return []; } };
    }

    if (this.scannerEngine.addRule) {

        this._scannerLastPrices = this._scannerLastPrices || {};

        this.scannerEngine.addRule({
            id: "momentum-scan",
            name: "Momentum Scan",
            evaluate: data => {

                if (!data || !data.symbol || typeof data.price !== "number") return false;

                const prev = this._scannerLastPrices[data.symbol];
                this._scannerLastPrices[data.symbol] = data.price;

                if (prev == null) return false;

                const pct = Math.abs(((data.price - prev) / prev) * 100);

                return pct >= 0.1;

            }
        });

    }

    this.registerModule("scannerEngine", this.scannerEngine);

}

async connectScannerPipeline()  {

    if (!this.eventBus) return;

    this._scannerSymbols = this.watchSymbols || ["AAPL","MSFT","NVDA","AMZN","GOOGL","META","TSLA","BTCUSD"];

    this.eventBus.on("market:update", async market => {

        if (!this.scannerEngine || !this.scannerEngine.scan) return;

        if (this.scannerEngine.running) return; // avoid overlapping scans

        try {

            const results = await this.scannerEngine.scan(this._scannerSymbols);

            if (results && results.length) {
                this.eventBus.emit("scanner:updated", results);
            }

        }
        catch (error) {

            console.warn("[Scanner] scan failed:", error);

        }

    });

}

    /* ======================================================
       NOTIFICATIONS
    ====================================================== */

    async initializeNotifications() {

        console.group("Notifications");
        await this.initializeNotificationManager();
        await this.connectNotificationPipeline();
        console.groupEnd();

    }

    async initializeNotificationManager() {

        console.log("Loading NotificationManager...");

        if (typeof NotificationManager !== "undefined") {
            this.notificationManager = new NotificationManager({ eventBus: this.eventBus });
        }
        else if (window.NotificationManager) {
            this.notificationManager = new window.NotificationManager({ eventBus: this.eventBus });
        }
        else {
            this.notificationManager = {
                notify(message) { console.log("[Notification]", message); }
            };
        }

        this.registerModule("notificationManager", this.notificationManager);

    }

    async connectNotificationPipeline() {

        if (!this.eventBus) return;

        const events = [
            "strategy:signals",
            "execution:order",
            "portfolio:updated",
            "risk:updated",
            "scanner:updated"
        ];

        events.forEach(eventName => {

            this.eventBus.on(eventName, payload => {

                if (this.notificationManager && this.notificationManager.notify) {
                    this.notificationManager.notify({ event: eventName, payload });
                }

            });

        });

    }

    checkPipelineHealth() {
        return {
            risk: !!this.riskEngine,
            scanner: !!this.scannerEngine,
            notifications: !!this.notificationManager
        };
    }

    /* ======================================================
       DASHBOARD
    ====================================================== */

    async initializeDashboard() {

        console.group("Dashboard");
        await this.initializeMainDashboard();
        await this.initializeChartsDashboard();
        await this.initializePortfolioDashboard();
        await this.initializeOrderBookWidget();
        await this.initializeNewsDashboard();
        await this.initializePnLDashboard();
        await this.initializeRiskDashboard();
        await this.initializePerformanceDashboard();
        await this.initializeHeatmapDashboard();
        await this.initializeAlertsDashboard();
        await this.initializeFrontierChart();
        await this.connectDashboardPipeline();
        console.groupEnd();

    }

    async initializeOrderBookWidget() {

        console.log("Loading OrderBookWidget...");

        const container = document.getElementById("orderBook");

        if (!container) {
            console.warn("orderBook container not found.");
            return;
        }

        if (typeof OrderBookWidget !== "undefined") {
            this.orderBookWidget = new OrderBookWidget(container, this.eventBus);
        }
        else if (window.OrderBookWidget) {
            this.orderBookWidget = new window.OrderBookWidget(container, this.eventBus);
        }
        else {
            console.warn("OrderBookWidget not found.");
            return;
        }

        this.registerModule("orderBookWidget", this.orderBookWidget);

    }

    async initializeNewsDashboard() {

        console.log("Loading News Feed...");

        const container = document.getElementById("newsFeed");

        if (!container) {
            console.warn("newsFeed container not found.");
            return;
        }

        if (typeof NewsFeed !== "undefined") {
            this.newsFeed = new NewsFeed(container, this.newsManager);
        }
        else if (window.NewsFeed) {
            this.newsFeed = new window.NewsFeed(container, this.newsManager);
        }
        else {
            console.warn("NewsFeed not found.");
            return;
        }

        this.registerModule("newsFeed", this.newsFeed);

    }

    async initializeMainDashboard() {
        console.log("Loading Dashboard...");
        this.dashboard = typeof Dashboard !== "undefined" ? new Dashboard() : {};
    }

    async initializeChartsDashboard() {
        console.log("Loading Charts Dashboard...");
        this.chartsDashboard = typeof ChartsDashboard !== "undefined" ? new ChartsDashboard() : {};
    }

    async initializePortfolioDashboard() {

        console.log("Loading PortfolioDashboard...");

        const positionsSource = {
            get positions() {
                const list = typeof getPositions === "function" ? getPositions() : [];
                return new Map(list.map(p => [p.symbol, p]));
            }
        };

        const priceSource = {
            getQuote(symbol) {
                const asset = typeof getAsset === "function" ? getAsset(symbol) : null;
                return asset ? { price: asset.price } : null;
            }
        };

        if (typeof PortfolioDashboard !== "undefined") {
            this.portfolioDashboard = new PortfolioDashboard(positionsSource, priceSource, this.eventBus);
        }
        else if (window.PortfolioDashboard) {
            this.portfolioDashboard = new window.PortfolioDashboard(positionsSource, priceSource, this.eventBus);
        }
        else {
            console.warn("PortfolioDashboard not found.");
            return;
        }

        this.registerModule("portfolioDashboard", this.portfolioDashboard);

    }

    async initializePnLDashboard() {
        console.log("Loading PnL Dashboard...");
        this.pnlDashboard = typeof PnLDashboard !== "undefined" ? new PnLDashboard() : {};
    }

    async initializeRiskDashboard() {
        console.log("Loading Risk Dashboard...");
        this.riskDashboard = typeof RiskDashboard !== "undefined" ? new RiskDashboard() : {};
    }

    async initializePerformanceDashboard() {
        console.log("Loading Performance Dashboard...");
        this.performanceDashboard = typeof PerformanceDashboard !== "undefined" ? new PerformanceDashboard() : {};
    }

    async initializeHeatmapDashboard() {
        console.log("Loading Heatmap Dashboard...");
        this.heatmapDashboard = typeof HeatmapDashboard !== "undefined" ? new HeatmapDashboard() : {};
    }

    async initializeAlertsDashboard() {
        console.log("Loading Alerts Dashboard...");
        this.alertDashboard = typeof AlertsDashboard !== "undefined" ? new AlertsDashboard() : {};
    }

    async initializeFrontierChart() {
        console.log("Loading Frontier Chart...");
        this.frontierChart = typeof FrontierChart !== "undefined" ? new FrontierChart() : {};
    }

    async connectDashboardPipeline() {

        if (!this.eventBus) return;

        this.eventBus.on("market:update", data => {
            this.chartsDashboard?.update?.(data);
            this.heatmapDashboard?.update?.(data);
        });

        this.eventBus.on("portfolio:updated", portfolio => {
            this.portfolioDashboard?.update?.(portfolio);
            this.pnlDashboard?.update?.(portfolio);
            this.performanceDashboard?.update?.(portfolio);
            this.frontierChart?.update?.(portfolio);
        });

        this.eventBus.on("risk:updated", risk => {
            this.riskDashboard?.update?.(risk);
        });

    }

    checkDashboardHealth() {
        return {
            dashboard: !!this.dashboard,
            charts: !!this.chartsDashboard,
            portfolio: !!this.portfolioDashboard,
            pnl: !!this.pnlDashboard,
            risk: !!this.riskDashboard,
            performance: !!this.performanceDashboard,
            heatmap: !!this.heatmapDashboard,
            alerts: !!this.alertDashboard,
            frontier: !!this.frontierChart
        };
    }

    /* ======================================================
       CHARTS
    ====================================================== */

    async initializeCharts() {

        console.group("Charts");
        await this.initializeCandlestickChart();
        await this.initializeChartControls();
        await this.connectChartPipeline();
        console.groupEnd();

    }

    async initializeCandlestickChart() {

        console.log("Loading Candlestick Chart...");

        if (typeof CandlestickChart !== "undefined") {
            this.candlestickChart = new CandlestickChart({
                eventBus: this.eventBus,
                marketData: this.marketDataService
            });
        }
        else if (window.CandlestickChart) {
            this.candlestickChart = new window.CandlestickChart({
                eventBus: this.eventBus,
                marketData: this.marketDataService
            });
        }
        else {
            this.candlestickChart = { update() {}, render() {} };
        }

        this.registerModule("candlestickChart", this.candlestickChart);

    }

    async initializeChartControls() {

    console.log("Loading Chart Controls (legacy toolbar disabled)...");

    this.chartControls = { render() { return null; } };

    this.registerModule("chartControls", this.chartControls);

}

    async connectChartPipeline() {

        if (!this.eventBus) return;

        this.eventBus.on("market:update", candle => {
            this.candlestickChart?.update?.(candle);
        });

    }

    /* ======================================================
       WIDGETS
    ====================================================== */

    async initializeWidgets() {

        console.group("Widgets");
        await this.initializeClockWidget();
        await this.initializeStatusBar();
        await this.initializeAlertsWidget();
        await this.initializeToolbar();
        await this.connectWidgetPipeline();
        console.groupEnd();

    }

    async initializeClockWidget() {

        console.log("Loading Clock Widget...");

        if (typeof ClockWidget !== "undefined") {
            this.clockWidget = new ClockWidget();
        }
        else if (window.ClockWidget) {
            this.clockWidget = new window.ClockWidget();
        }
        else {
            this.clockWidget = { update() {} };
        }

        this.registerModule("clockWidget", this.clockWidget);

    }

    async initializeStatusBar() {

        console.log("Loading Status Bar...");

        if (typeof StatusBar !== "undefined") {
            this.statusBar = new StatusBar({ eventBus: this.eventBus });
        }
        else if (window.StatusBar) {
            this.statusBar = new window.StatusBar({ eventBus: this.eventBus });
        }
        else {
            this.statusBar = { update() {} };
        }

        this.registerModule("statusBar", this.statusBar);

    }

    async initializeAlertsWidget() {

        console.log("Loading Alerts Widget...");

        const container = document.getElementById("alertsPanel");

        if (!container) {
            console.warn("alertsPanel container not found.");
        }

        if (typeof AlertsWidget !== "undefined") {
            this.alertWidget = new AlertsWidget({ eventBus: this.eventBus });
        }
        else if (window.AlertsWidget) {
            this.alertWidget = new window.AlertsWidget({ eventBus: this.eventBus });
        }
        else {
            this.alertWidget = { add() {} };
        }

        if (container && this.alertWidget.initialize) {
            this.alertWidget.initialize(container);
        }

        this.registerModule("alertWidget", this.alertWidget);

    }

    async initializeToolbar() {

        console.log("Loading Toolbar...");

        if (typeof Toolbar !== "undefined") {
            this.toolBar = new Toolbar({ eventBus: this.eventBus });
        }
        else if (window.Toolbar) {
            this.toolBar = new window.Toolbar({ eventBus: this.eventBus });
        }
        else {
            this.toolBar = { update() {} };
        }

        this.registerModule("toolBar", this.toolBar);

    }

    async connectWidgetPipeline() {

        if (!this.eventBus) return;

        this.eventBus.on("market:update", data => {
            this.statusBar?.update?.(data);
        });

        this.eventBus.on("strategy:signals", signal => {
            this.alertWidget?.add?.(signal);
        });

        // Price-drop alerting
        this._lastPrices = this._lastPrices || {};

this.eventBus.on("market:update", data => {

    if (!data || !data.symbol || data.price == null) return;

    const prev = this._lastPrices[data.symbol];

    this._lastPrices[data.symbol] = data.price;

    if (prev != null) {

        const pctChange = ((data.price - prev) / prev) * 100;

        if (pctChange <= -0.15) {

            this.alertWidget?.add?.({
                title: `${data.symbol} Price Drop`,
                message: `Dropped ${pctChange.toFixed(2)}% to $${data.price.toFixed(2)}`,
                severity: "warning"
            });

        }

    }

});

    }

    checkUIHealth() {
        return {
            chart: !!this.candlestickChart,
            controls: !!this.chartControls,
            toolbar: !!this.toolBar,
            statusBar: !!this.statusBar,
            alerts: !!this.alertWidget,
            clock: !!this.clockWidget
        };
    }

    /* ======================================================
       LAYOUTS
    ====================================================== */

    async initializeLayouts() {

        console.group("Layouts");
        await this.initializeLayoutManager();
        await this.initializeWorkspaceManager();
        await this.initializeDragManager();
        await this.initializeResizeManager();
        console.groupEnd();

    }

    async initializeLayoutManager() {

        console.log("Loading LayoutManager...");

        if (typeof LayoutManager !== "undefined") {
            this.layoutManager = new LayoutManager({ eventBus: this.eventBus });
        }
        else if (window.LayoutManager) {
            this.layoutManager = new window.LayoutManager({ eventBus: this.eventBus });
        }
        else {
            this.layoutManager = { initialize() {}, loadLayout() {} };
        }

        this.registerModule("layoutManager", this.layoutManager);

    }

    async initializeWorkspaceManager() {

        console.log("Loading WorkspaceManager...");

        if (typeof WorkspaceManager !== "undefined") {
            this.workspaceManager = new WorkspaceManager({
                eventBus: this.eventBus,
                layoutManager: this.layoutManager
            });
        }
        else if (window.WorkspaceManager) {
            this.workspaceManager = new window.WorkspaceManager({
                eventBus: this.eventBus,
                layoutManager: this.layoutManager
            });
        }
        else {
            this.workspaceManager = { saveWorkspace() {}, loadWorkspace() {} };
        }

        this.registerModule("workspaceManager", this.workspaceManager);

    }

    async initializeDragManager() {

        console.log("Loading DragManager...");

        if (typeof DragManager !== "undefined") {
            this.dragManager = new DragManager({ eventBus: this.eventBus });
        }
        else if (window.DragManager) {
            this.dragManager = new window.DragManager({ eventBus: this.eventBus });
        }
        else {
            this.dragManager = { enable() {} };
        }

        this.registerModule("dragManager", this.dragManager);

    }

    async initializeResizeManager() {

        console.log("Loading ResizeManager...");

        if (typeof ResizeManager !== "undefined") {
            this.resizeManager = new ResizeManager({ eventBus: this.eventBus });
        }
        else if (window.ResizeManager) {
            this.resizeManager = new window.ResizeManager({ eventBus: this.eventBus });
        }
        else {
            this.resizeManager = { enable() {} };
        }

        this.registerModule("resizeManager", this.resizeManager);

    }

    /* ======================================================
       TERMINAL
    ====================================================== */

    async initializeTerminal() {

        console.group("Terminal");
        await this.initializeTerminalInstance();
        await this.initializeCommandBar();
        await this.connectTerminalPipeline();
        console.groupEnd();

    }

    async initializeTerminalInstance() {

        console.log("Loading Terminal...");

        const footer = document.getElementById("bottomConsole");

        let consoleOutput = document.getElementById("consoleOutput");

        if (!consoleOutput && footer) {
            consoleOutput = document.createElement("div");
            consoleOutput.id = "consoleOutput";
            consoleOutput.className = "console-output";
            footer.insertBefore(consoleOutput, footer.firstChild);
        }

        if (typeof Terminal !== "undefined") {
            this.terminal = new Terminal({ eventBus: this.eventBus, outputElement: consoleOutput });
        }
        else if (window.Terminal) {
            this.terminal = new window.Terminal({ eventBus: this.eventBus, outputElement: consoleOutput });
        }
        else {
            this.terminal = { print(message) { console.log(message); } };
        }

        if (this.terminal.start) {
            this.terminal.start();
        }

        this.registerModule("terminal", this.terminal);

    }

    async initializeCommandBar() {

        console.log("Loading CommandBar...");

        const commandInput = document.getElementById("commandInput");
        const consoleInput = document.getElementById("consoleInput");

        const makeBar = inputElement => {

            if (!inputElement) return null;

            let bar;

            if (typeof CommandBar !== "undefined") {
                bar = new CommandBar({ terminal: this.terminal, inputElement, eventBus: this.eventBus });
            }
            else if (window.CommandBar) {
                bar = new window.CommandBar({ terminal: this.terminal, inputElement, eventBus: this.eventBus });
            }
            else {
                return null;
            }

            bar.initialize();

            return bar;

        };

        this.commandBar = makeBar(commandInput);
        this.consoleBar = makeBar(consoleInput);

        this.registerModule("commandBar", this.commandBar);

    }

    async initializeShortcuts() {

        console.log("Loading Shortcuts...");

        if (typeof Shortcuts !== "undefined") {
            this.shortcuts = new Shortcuts({ eventBus: this.eventBus });
        }
        else if (window.Shortcuts) {
            this.shortcuts = new window.Shortcuts({ eventBus: this.eventBus });
        }
        else {
            this.shortcuts = { register() {} };
        }

        this.registerModule("shortcuts", this.shortcuts);

    }

    async connectTerminalPipeline() {

        if (!this.eventBus) return;

        this.eventBus.on("application:log", message => {
            this.terminal?.print?.(message);
        });

        this.eventBus.on("application:error", error => {
            this.terminal?.print?.(error);
        });

    }

    checkDesktopHealth() {
        return {
            layout: !!this.layoutManager,
            workspace: !!this.workspaceManager,
            drag: !!this.dragManager,
            resize: !!this.resizeManager,
            terminal: !!this.terminal,
            commandBar: !!this.commandBar
        };
    }

    /* ======================================================
       AI
    ====================================================== */

    async initializeAI() {

        console.group("Artificial Intelligence");
        await this.initializeContextMemory();
        await this.initializePromptEngine();
        await this.initializeCommandInterpreter();
        await this.initializeAIManager();
        await this.initializeAIAssistants();
        await this.connectAIPipeline();
        await this.connectAIAssistants();
        console.groupEnd();

    }

    async initializeContextMemory() {

        console.log("Loading ContextMemory...");

        if (typeof ContextMemory !== "undefined") {
            this.contextMemory = new ContextMemory();
        }
        else if (window.ContextMemory) {
            this.contextMemory = new window.ContextMemory();
        }
        else {
            this.contextMemory = {
                data: {},
                set(key, value) { this.data[key] = value; },
                get(key) { return this.data[key]; }
            };
        }

        this.registerModule("contextMemory", this.contextMemory);

    }

    async initializePromptEngine() {

        console.log("Loading PromptEngine...");

        if (typeof PromptEngine !== "undefined") {
            this.promptEngine = new PromptEngine();
        }
        else if (window.PromptEngine) {
            this.promptEngine = new window.PromptEngine();
        }
        else {
            this.promptEngine = { build(prompt) { return prompt; } };
        }

        this.registerModule("promptEngine", this.promptEngine);

    }

    async initializeCommandInterpreter() {

        console.log("Loading CommandInterpreter...");

        if (typeof CommandInterpreter !== "undefined") {
            this.commandInterpreter = new CommandInterpreter({
                eventBus: this.eventBus,
                context: this.contextMemory
            });
        }
        else if (window.CommandInterpreter) {
            this.commandInterpreter = new window.CommandInterpreter({
                eventBus: this.eventBus,
                context: this.contextMemory
            });
        }
        else {
            this.commandInterpreter = { execute(command) { console.log(command); } };
        }

        this.registerModule("commandInterpreter", this.commandInterpreter);

    }

    async initializeAIManager() {

        console.log("Loading AIManager...");

        if (typeof AIManager !== "undefined") {
            this.aiManager = new AIManager({
                eventBus: this.eventBus,
                context: this.contextMemory,
                promptEngine: this.promptEngine
            });
        }
        else if (window.AIManager) {
            this.aiManager = new window.AIManager({
                eventBus: this.eventBus,
                context: this.contextMemory,
                promptEngine: this.promptEngine
            });
        }
        else {
            this.aiManager = { ask(prompt) { return prompt; } };
        }

        this.registerModule("aiManager", this.aiManager);

    }

    async connectAIPipeline() {

        if (!this.eventBus) return;

        this.eventBus.on("terminal:command", command => {
            this.commandInterpreter?.execute?.(command);
        });

        this.eventBus.on("market:update", market => {
            this.contextMemory?.set?.("market", market);
        });

        this.eventBus.on("portfolio:updated", portfolio => {
            this.contextMemory?.set?.("portfolio", portfolio);
        });

    }

    checkAIHealth() {
        return {
            aiManager: !!this.aiManager,
            context: !!this.contextMemory,
            prompts: !!this.promptEngine,
            interpreter: !!this.commandInterpreter
        };
    }

    async initializeCommands() {

        console.log("Loading Commands...");

        if (this.eventBus) {
            this.eventBus.on("terminal:input", raw => {
                this.commandInterpreter?.execute?.(raw);
            });
        }

    }

    async initializeAIAssistants() {

        console.log("Loading AI Assistants...");

        await this.initializeCopilot();
        await this.initializeTradeAssistant();
        await this.initializePortfolioAdvisor();
        await this.initializeRiskAdvisor();
        await this.initializeNewsAnalyzer();
        await this.initializeMarketSummarizer();
        await this.initializeSignalExplainer();
        await this.initializeStrategyGenerator();

    }

    async initializeCopilot() {

        const container = document.getElementById("aiPanel");

        this.copilot = typeof Copilot !== "undefined"
            ? new Copilot({ eventBus: this.eventBus, ai: this.aiManager, container })
            : (window.Copilot
                ? new window.Copilot({ eventBus: this.eventBus, ai: this.aiManager, container })
                : {});

        this.registerModule("copilot", this.copilot);

    }

    async initializeTradeAssistant() {
        this.tradeAssistant = typeof TradeAssistant !== "undefined"
            ? new TradeAssistant({ ai: this.aiManager }) : {};
        this.registerModule("tradeAssistant", this.tradeAssistant);
    }

    async initializePortfolioAdvisor() {
        this.portfolioAdvisor = typeof PortfolioAdvisor !== "undefined"
            ? new PortfolioAdvisor({ ai: this.aiManager }) : {};
        this.registerModule("portfolioAdvisor", this.portfolioAdvisor);
    }

    async initializeRiskAdvisor() {
        this.riskAdvisor = typeof RiskAdvisor !== "undefined"
            ? new RiskAdvisor({ ai: this.aiManager }) : {};
        this.registerModule("riskAdvisor", this.riskAdvisor);
    }

    async initializeNewsAnalyzer() {
        this.newsAnalyzer = typeof NewsAnalyzer !== "undefined"
            ? new NewsAnalyzer({ ai: this.aiManager }) : {};
        this.registerModule("newsAnalyzer", this.newsAnalyzer);
    }

    async initializeMarketSummarizer() {
        this.marketSummarizer = typeof MarketSummarizer !== "undefined"
            ? new MarketSummarizer({ ai: this.aiManager }) : {};
        this.registerModule("marketSummarizer", this.marketSummarizer);
    }

    async initializeSignalExplainer() {
        this.signalExplainer = typeof SignalExplainer !== "undefined"
            ? new SignalExplainer({ ai: this.aiManager }) : {};
        this.registerModule("signalExplainer", this.signalExplainer);
    }

    async initializeStrategyGenerator() {
        this.strategyGenerator = typeof StrategyGenerator !== "undefined"
            ? new StrategyGenerator({ ai: this.aiManager }) : {};
        this.registerModule("strategyGenerator", this.strategyGenerator);
    }

    async connectAIAssistants() {

    if (!this.eventBus) return;

    this._lastFlatIndicators = this._lastFlatIndicators || {};

    this.eventBus.on("indicator:update", payload => {
        if (payload?.symbol) {
            this._lastFlatIndicators[payload.symbol] = payload.flat;
        }
    });

    this.buildTradePlan = (symbol, riskPercent = 1) => {

    if (!this.tradeAssistant || !this.tradeAssistant.buildTradePlan) return null;

    const asset = typeof getAsset === "function" ? getAsset(symbol) : null;

    if (!asset) return null;

    const atr = this.liveDashboard?.calculateATR?.(symbol);

    if (!atr) return { error: "Not enough price history yet for ATR." };

    // Rough account value: total portfolio value + a flat notional cash base
    const orders = typeof getFilledOrders === "function" ? getFilledOrders() : [];

    let portfolioValue = 100000; // notional starting equity for sizing purposes

    const plan = this.tradeAssistant.buildTradePlan({
        symbol,
        accountValue: portfolioValue,
        entry: asset.price,
        atr,
        direction: "long",
        riskPercent
    });

    return plan;

};

    this.eventBus.on("strategy:signals", signals => {

        if (!this.signalExplainer || !this.signalExplainer.explain) return;

        const list = Array.isArray(signals) ? signals : [signals];

        list.forEach(signal => {

            if (!signal || !signal.symbol) return;

            const indicatorContext =
                this._lastFlatIndicators[signal.symbol] || { price: signal.price };

            const explanation = this.signalExplainer.explain(
                signal.symbol,
                signal.direction,
                indicatorContext
            );

            if (this.liveDashboard && this.liveDashboard.aiSay) {
                this.liveDashboard.aiSay(explanation.summary);
            }

        });

    });

    this.eventBus.on("portfolio:updated", () => {

    if (!this.portfolioAdvisor || !this.portfolioAdvisor.review) return;

    const orders = typeof getFilledOrders === "function" ? getFilledOrders() : [];

    const positions = {};

    orders.forEach(order => {

        if (!positions[order.symbol]) {
            positions[order.symbol] = { symbol: order.symbol, qty: 0, cost: 0 };
        }

        const pos = positions[order.symbol];
        const sign = order.side === "BUY" ? 1 : -1;

        pos.qty += sign * order.quantity;
        pos.cost += sign * order.quantity * (order.limitPrice || 0);

    });

    const holdings = Object.values(positions)

        .filter(p => p.qty !== 0)

        .map(p => {

            const currentPrice =
                (typeof getAsset === "function" ? getAsset(p.symbol)?.price : null) ?? 0;

            return {
                symbol: p.symbol,
                value: p.qty * currentPrice,
                sector: "Unclassified",
                dailyReturns: []
            };

        });

    if (!holdings.length) return;

    const result = this.portfolioAdvisor.review(holdings);

    if (result.recommendations && result.recommendations.length && this.liveDashboard) {

        const topRec = result.recommendations[0];

        this.liveDashboard.aiSay(
            `Portfolio review: ${topRec} (diversification score: ${result.diversificationScore.toFixed(0)}/100)`
        );

    }

});

    this.eventBus.on("risk:updated", risk => {
        this._lastRiskAdvisorRun = this._lastRiskAdvisorRun || {};

this.eventBus.on("indicator:update", payload => {

    if (!this.riskAdvisor || !this.riskAdvisor.analyze) return;
    if (!payload || !payload.symbol) return;

    const now = Date.now();
    const last = this._lastRiskAdvisorRun[payload.symbol] || 0;

    if (now - last < 15000) return; // throttle: once per 15s per symbol

    const returns =
        (this.liveDashboard?.returnHistory?.[payload.symbol]) || [];

    if (returns.length < 10) return; // need enough history to be meaningful

    this._lastRiskAdvisorRun[payload.symbol] = now;

    const result = this.riskAdvisor.analyze(payload.symbol, returns);

    if (this.liveDashboard && this.liveDashboard.aiSay) {
        this.liveDashboard.aiSay(
            `Risk (${payload.symbol}, ${result.riskRating}): ${result.commentary}`
        );
    }

});
    });

    this.eventBus.on("market:update", market => {
        this._lastSummaryRun = this._lastSummaryRun || {};

this.eventBus.on("indicator:update", payload => {

    if (!this.marketSummarizer || !this.marketSummarizer.summarize) return;
    if (!payload || !payload.symbol) return;

    const now = Date.now();
    const last = this._lastSummaryRun[payload.symbol] || 0;

    if (now - last < 12000) return; // throttle: once per 12s per symbol

    const series = this.candleStore?.get?.(payload.symbol, "tick") ?? [];

    if (series.length < 10) return; // need enough bars to summarize meaningfully

    this._lastSummaryRun[payload.symbol] = now;

    const indicators = payload.flat || {};

    const result = this.marketSummarizer.summarize(payload.symbol, series, indicators);

    if (this.liveDashboard && this.liveDashboard.aiSay) {

        const note = result.notes[0];

        this.liveDashboard.aiSay(
            `${payload.symbol}: ${result.trend}, vol ${result.volatility}. ${note}`
        );

    }

});
    });

    this.eventBus.on("news:update", news => {
        this.newsAnalyzer?.analyze?.(news);
    });

}
    /* ======================================================
       STARTUP
    ====================================================== */

    async start() {

        console.group("Application Startup");

        try {

            await this.initializeDOM();
            await this.restoreWorkspace();
            await this.render();
            await this.startServices();
            await this.runHealthChecks();

            this.running = true;
            this.startedAt = new Date();

            this.eventBus?.emit?.("application:started", { startedAt: this.startedAt });
            if (typeof LiveDashboard !== "undefined") {
    this.liveDashboard = new LiveDashboard(this);
}

            console.log("Application started successfully.");

        }
        catch (error) {

            console.error("Application startup failed.", error);
            this.errors.push(error);
            throw error;

        }

        console.groupEnd();

    }

    async initializeDOM() {
        console.log("Initializing DOM...");
        this.rootElement = document.getElementById("app") || document.body;
    }

    async restoreWorkspace() {
        console.log("Restoring Workspace...");
        this.workspaceManager?.loadWorkspace?.();
    }

    async render() {

        console.log("Rendering UI...");

        this.dashboard?.render?.();
        this.candlestickChart?.render?.();
        this.statusBar?.render?.();
        this.toolBar?.render?.();

    }

    async startServices() {

        console.log("Starting Runtime Services...");

        this.scheduler?.start?.();
        this.marketDataService?.start?.();
        this.newsService?.start?.();
        this.webSocketService?.start?.();

    }

    async runHealthChecks() {

        console.group("Health Check");

        const report = {
            core: this.checkCoreHealth?.(),
            runtime: this.checkRuntimeHealth?.(),
            services: this.checkServiceHealth?.(),
            analytics: this.checkAnalyticsHealth?.(),
            execution: this.checkExecutionHealth?.(),
            portfolio: this.checkPortfolioHealth?.(),
            pipeline: this.checkPipelineHealth?.(),
            dashboard: this.checkDashboardHealth?.(),
            ui: this.checkUIHealth?.(),
            desktop: this.checkDesktopHealth?.(),
            ai: this.checkAIHealth?.()
        };

        console.table(report);
        console.groupEnd();

        return report;

    }

    async shutdown() {

        console.warn("Shutting down...");

        this.running = false;

        this.scheduler?.stop?.();
        this.marketDataService?.disconnect?.();
        this.webSocketService?.disconnect?.();

        this.eventBus?.emit?.("application:shutdown");

    }

    version() {
        return {
            name: "Institutional Trading Terminal",
            version: "1.0.0",
            startedAt: this.startedAt,
            modules: this.modules.length,
            errors: this.errors.length
        };
    }

}

window.addEventListener("DOMContentLoaded", async () => {

    try {

        const app = new Application();
        window.app = app;
        await app.bootstrap();

    }
    catch (error) {

        console.error("Fatal startup error:", error);

    }

});

window.addEventListener("beforeunload", () => {

    if (window.app) {
        window.app.shutdown();
    }

});
/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Worker Factory
========================================================== */

"use strict";

class WorkerFactory {

    constructor(options = {}) {

        this.basePath =
            options.basePath ??
            "./js/workers/";

        this.cacheWorkers =
            options.cacheWorkers ?? true;

        this.registry = new Map();

        this.instances = new Map();

        this.initializeDefaults();

    }

    /* ======================================================
       DEFAULT REGISTRY
    ====================================================== */

    initializeDefaults() {

        this.register(

            "montecarlo",

            "MonteCarloWorker.js"

        );

        this.register(

            "optimization",

            "OptimizationWorker.js"

        );

        this.register(

            "indicator",

            "IndicatorWorker.js"

        );

        this.register(

            "statistics",

            "StatisticsWorker.js"

        );

        this.register(

            "correlation",

            "CorrelationWorker.js"

        );

        this.register(

            "matrix",

            "MatrixWorker.js"

        );

        this.register(

            "backtest",

            "BacktestWorker.js"

        );

    }

    /* ======================================================
       REGISTER
    ====================================================== */

    register(type, file) {

        if (!type || !file) {

            throw new Error(

                "Worker type and file required."

            );

        }

        this.registry.set(

            type,

            file

        );

    }

    /* ======================================================
       EXISTS
    ====================================================== */

    has(type) {

        return this.registry.has(type);

    }

    /* ======================================================
       CREATE
    ====================================================== */

    create(type) {

        if (!this.registry.has(type)) {

            throw new Error(

                `Unknown worker: ${type}`

            );

        }

        if (

            this.cacheWorkers &&

            this.instances.has(type)

        ) {

            return this.instances.get(type);

        }

        const file =

            this.registry.get(type);

        const worker =

            new Worker(

                this.basePath + file,

                {

                    type: "module"

                }

            );

        worker.dataset = {

            workerType: type

        };

        if (this.cacheWorkers) {

            this.instances.set(

                type,

                worker

            );

        }

        eventBus.emit(

            "workerfactory:create",

            {

                type,

                file

            }

        );

        return worker;

    }

    /* ======================================================
       DESTROY
    ====================================================== */

    destroy(type) {

        const worker =

            this.instances.get(type);

        if (!worker) {

            return false;

        }

        worker.terminate();

        this.instances.delete(type);

        eventBus.emit(

            "workerfactory:destroy",

            {

                type

            }

        );

        return true;

    }

    /* ======================================================
       DESTROY ALL
    ====================================================== */

    destroyAll() {

        for (

            const worker

            of this.instances.values()

        ) {

            worker.terminate();

        }

        this.instances.clear();

        eventBus.emit(

            "workerfactory:destroyAll"

        );

    }

    /* ======================================================
       LIST TYPES
    ====================================================== */

    workerTypes() {

        return [

            ...this.registry.keys()

        ];

    }

    /* ======================================================
       LIST ACTIVE
    ====================================================== */

    activeWorkers() {

        return [

            ...this.instances.keys()

        ];

    }

    /* ======================================================
       COUNT
    ====================================================== */

    activeCount() {

        return this.instances.size;

    }

    /* ======================================================
       CONFIG
    ====================================================== */

    configure(options = {}) {

        Object.assign(

            this,

            options

        );

    }

    /* ======================================================
       INFO
    ====================================================== */

    info() {

        return {

            registered:

                this.workerTypes(),

            active:

                this.activeWorkers(),

            activeCount:

                this.activeCount(),

            basePath:

                this.basePath,

            cacheWorkers:

                this.cacheWorkers

        };

    }

}

window.WorkerFactory = WorkerFactory;
/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Dependency Injection Container
========================================================== */

"use strict";

class DependencyContainer {

    constructor() {

        this.services = new Map();

        this.factories = new Map();

        this.singletons = new Map();

    }

    /* ======================================================
       REGISTER INSTANCE
    ====================================================== */

    register(name, instance) {

        this.services.set(name, instance);

    }

    /* ======================================================
       REGISTER FACTORY
    ====================================================== */

    registerFactory(name, factory) {

        this.factories.set(name, factory);

    }

    /* ======================================================
       REGISTER SINGLETON
    ====================================================== */

    registerSingleton(name, factory) {

        this.singletons.set(name, {

            factory,

            instance: null

        });

    }

    /* ======================================================
       RESOLVE
    ====================================================== */

    resolve(name) {

        if (this.services.has(name)) {

            return this.services.get(name);

        }

        if (this.singletons.has(name)) {

            const singleton = this.singletons.get(name);

            if (!singleton.instance) {

                singleton.instance = singleton.factory(this);

            }

            return singleton.instance;

        }

        if (this.factories.has(name)) {

            return this.factories.get(name)(this);

        }

        throw new Error(

            `Dependency "${name}" not registered.`

        );

    }

    /* ======================================================
       EXISTS
    ====================================================== */

    has(name) {

        return (

            this.services.has(name) ||

            this.factories.has(name) ||

            this.singletons.has(name)

        );

    }

    /* ======================================================
       REMOVE
    ====================================================== */

    remove(name) {

        this.services.delete(name);

        this.factories.delete(name);

        this.singletons.delete(name);

    }

    /* ======================================================
       CLEAR
    ====================================================== */

    clear() {

        this.services.clear();

        this.factories.clear();

        this.singletons.clear();

    }

    /* ======================================================
       LIST
    ====================================================== */

    list() {

        return {

            services: [...this.services.keys()],

            factories: [...this.factories.keys()],

            singletons: [...this.singletons.keys()]

        };

    }

    /* ======================================================
       STATS
    ====================================================== */

    stats() {

        return {

            services: this.services.size,

            factories: this.factories.size,

            singletons: this.singletons.size

        };

    }

}

/* ==========================================================
   GLOBAL CONTAINER
========================================================== */

const container = new DependencyContainer();

/* ==========================================================
   REGISTER CORE SERVICES
========================================================== */

container.register(

    "eventBus",

    window.eventBus

);

container.register(

    "logger",

    window.logger

);

container.register(

    "cache",

    window.cache

);

container.register(

    "scheduler",

    window.scheduler

);

container.register(

    "workerPool",

    window.workerPool

);

/* ==========================================================
   EXPORTS
========================================================== */

window.DependencyContainer = DependencyContainer;

window.container = container;
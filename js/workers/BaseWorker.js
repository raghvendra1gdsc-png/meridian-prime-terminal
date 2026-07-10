/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Base Worker
========================================================== */

"use strict";

class BaseWorker {

    constructor(name = "BaseWorker") {

        this.name = name;

        this.version = "1.0.0";

        this.initialized = false;

        this.jobsCompleted = 0;

        this.jobsFailed = 0;

        this.startTime = Date.now();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.initialized = true;

    }

    /* ======================================================
       MESSAGE ENTRY
    ====================================================== */

    async handleMessage(event) {

        const {

            id,

            type,

            payload

        } = event.data;

        const started = performance.now();

        try {

            const result = await this.execute(

                type,

                payload

            );

            self.postMessage({

                id,

                success: true,

                worker: this.name,

                duration:

                    performance.now() -

                    started,

                result

            });

            this.jobsCompleted++;

        }

        catch (error) {

            this.jobsFailed++;

            self.postMessage({

                id,

                success: false,

                worker: this.name,

                duration:

                    performance.now() -

                    started,

                error:

                    error.message

            });

        }

    }

    /* ======================================================
       EXECUTE
    ====================================================== */

    async execute(type, payload) {

        throw new Error(

            "execute() not implemented."

        );

    }

    /* ======================================================
       RESET
    ====================================================== */

    reset() {

        this.jobsCompleted = 0;

        this.jobsFailed = 0;

        this.startTime = Date.now();

    }

    /* ======================================================
       STATS
    ====================================================== */

    statistics() {

        return {

            worker:

                this.name,

            initialized:

                this.initialized,

            completed:

                this.jobsCompleted,

            failed:

                this.jobsFailed,

            uptime:

                Date.now() -

                this.startTime

        };

    }

    /* ======================================================
       SHUTDOWN
    ====================================================== */

    shutdown() {

        self.close();

    }

}

/* ==========================================================
   EXPORT
========================================================== */

self.BaseWorker = BaseWorker;
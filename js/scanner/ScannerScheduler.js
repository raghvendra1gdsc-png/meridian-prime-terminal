/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Scanner Scheduler
========================================================== */

"use strict";

class ScannerScheduler {

    constructor(scannerEngine, options = {}) {

        if (!scannerEngine) {

            throw new Error(
                "ScannerEngine is required."
            );

        }

        this.engine = scannerEngine;

        this.jobs = new Map();

        this.running = false;

        this.eventBus =
            options.eventBus ||
            window.eventBus;

        this.logger =
            options.logger ||
            window.Logger;

    }

    /* ======================================================
       ADD JOB
    ====================================================== */

    schedule({

        id = crypto.randomUUID(),

        name = "Scheduled Scan",

        interval = 60000,

        symbols = []

    } = {}) {

        if (

            this.jobs.has(id)

        ) {

            throw new Error(

                "Job already exists."

            );

        }

        const timer = setInterval(

            async () => {

                try {

                    this.eventBus?.emit(

                        "scanner:schedule:start",

                        {

                            id,

                            name

                        }

                    );

                    await this.engine.scan(

                        symbols

                    );

                    this.eventBus?.emit(

                        "scanner:schedule:complete",

                        {

                            id,

                            name

                        }

                    );

                }

                catch (error) {

                    this.logger?.error?.(

                        error

                    );

                }

            },

            interval

        );

        this.jobs.set(id, {

            id,

            name,

            interval,

            symbols,

            timer,

            createdAt:

                Date.now()

        });

        return id;

    }

    /* ======================================================
       STOP JOB
    ====================================================== */

    stop(id) {

        const job =

            this.jobs.get(id);

        if (!job) {

            return false;

        }

        clearInterval(

            job.timer

        );

        this.jobs.delete(id);

        return true;

    }

    /* ======================================================
       STOP ALL
    ====================================================== */

    stopAll() {

        for (

            const job

            of this.jobs.values()

        ) {

            clearInterval(

                job.timer

            );

        }

        this.jobs.clear();

    }

    /* ======================================================
       RESTART
    ====================================================== */

    restart(id) {

        const job =

            this.jobs.get(id);

        if (!job) {

            return false;

        }

        const {

            name,

            interval,

            symbols

        } = job;

        this.stop(id);

        this.schedule({

            id,

            name,

            interval,

            symbols

        });

        return true;

    }

    /* ======================================================
       INFO
    ====================================================== */

    getJob(id) {

        return this.jobs.get(id);

    }

    getJobs() {

        return [

            ...this.jobs.values()

        ];

    }

    count() {

        return this.jobs.size;

    }

    has(id) {

        return this.jobs.has(id);

    }

    clear() {

        this.stopAll();

    }

}

window.ScannerScheduler = ScannerScheduler;
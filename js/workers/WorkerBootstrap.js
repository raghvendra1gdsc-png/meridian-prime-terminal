/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Worker Bootstrap
========================================================== */

"use strict";

class WorkerBootstrap {

    constructor(workerInstance = null) {

        this.worker = workerInstance;

        this.started = false;

        this.initialize();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        if (!this.worker) {

            throw new Error(
                "Worker instance is required."
            );

        }

        if (typeof this.worker.initialize === "function") {

            this.worker.initialize();

        }

        self.onmessage =

            this.onMessage.bind(this);

        self.onerror =

            this.onError.bind(this);

        this.started = true;

        this.send({

            type: "bootstrap",

            success: true,

            worker: this.worker.name,

            version:

                this.worker.version ?? "1.0.0"

        });

    }

    /* ======================================================
       MESSAGE
    ====================================================== */

    async onMessage(event) {

        try {

            await this.worker.handleMessage(

                event

            );

        }

        catch (error) {

            this.send({

                id:

                    event.data?.id,

                success: false,

                error:

                    error.message,

                worker:

                    this.worker.name

            });

        }

    }

    /* ======================================================
       ERROR
    ====================================================== */

    onError(error) {

        this.send({

            success: false,

            worker:

                this.worker.name,

            error:

                error.message ||

                "Unknown worker error"

        });

    }

    /* ======================================================
       SEND
    ====================================================== */

    send(message) {

        self.postMessage(message);

    }

    /* ======================================================
       SHUTDOWN
    ====================================================== */

    shutdown() {

        if (

            typeof this.worker.shutdown ===

            "function"

        ) {

            this.worker.shutdown();

        }

        self.close();

    }

}

/* ==========================================================
   EXPORT
========================================================== */

self.WorkerBootstrap = WorkerBootstrap;
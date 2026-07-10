/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Worker Pool
========================================================== */

"use strict";

class WorkerPool {

    constructor(maxWorkers = navigator.hardwareConcurrency || 4) {

        this.maxWorkers = maxWorkers;

        this.workers = [];

        this.queue = [];

        this.activeJobs = new Map();

        this.jobId = 0;

        this.initialize();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        for (let i = 0; i < this.maxWorkers; i++) {

            this.workers.push({

                id: i,

                busy: false,

                worker: null

            });

        }

    }

    /* ======================================================
       REGISTER WORKER
    ====================================================== */

    registerWorker(index, worker) {

        if (!this.workers[index]) return;

        this.workers[index].worker = worker;

    }

    /* ======================================================
       EXECUTE
    ====================================================== */

    execute(task) {

        return new Promise((resolve, reject) => {

            const id = ++this.jobId;

            this.queue.push({

                id,

                task,

                resolve,

                reject

            });

            this.processQueue();

        });

    }

    /* ======================================================
       PROCESS QUEUE
    ====================================================== */

    processQueue() {

        const worker = this.workers.find(

            w => !w.busy && w.worker

        );

        if (!worker) return;

        if (!this.queue.length) return;

        const job = this.queue.shift();

        worker.busy = true;

        this.activeJobs.set(job.id, worker);

        worker.worker.onmessage = event => {

            worker.busy = false;

            this.activeJobs.delete(job.id);

            job.resolve(event.data);

            this.processQueue();

        };

        worker.worker.onerror = error => {

            worker.busy = false;

            this.activeJobs.delete(job.id);

            job.reject(error);

            this.processQueue();

        };

        worker.worker.postMessage(job.task);

    }

    /* ======================================================
       CANCEL
    ====================================================== */

    cancel(jobId) {

        const worker = this.activeJobs.get(jobId);

        if (!worker) return false;

        worker.worker.terminate();

        worker.busy = false;

        this.activeJobs.delete(jobId);

        return true;

    }

    /* ======================================================
       CLEAR QUEUE
    ====================================================== */

    clearQueue() {

        this.queue = [];

    }

    /* ======================================================
       STATS
    ====================================================== */

    getStats() {

        return {

            workers: this.workers.length,

            busy: this.workers.filter(

                w => w.busy

            ).length,

            queued: this.queue.length,

            activeJobs: this.activeJobs.size

        };

    }

    /* ======================================================
       DESTROY
    ====================================================== */

    destroy() {

        this.workers.forEach(worker => {

            if (worker.worker) {

                worker.worker.terminate();

            }

        });

        this.workers = [];

        this.queue = [];

        this.activeJobs.clear();

    }

}

/* ==========================================================
   GLOBAL INSTANCE
========================================================== */

const workerPool = new WorkerPool();

window.WorkerPool = WorkerPool;

window.workerPool = workerPool;
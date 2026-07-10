/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Worker Manager
========================================================== */

"use strict";

class WorkerManager {

    constructor(options = {}) {

        this.maxWorkers =
            options.maxWorkers ??
            Math.max(2, navigator.hardwareConcurrency || 4);

        this.taskTimeout =
            options.taskTimeout ?? 30000;

        this.workers = new Map();

        this.idleWorkers = [];

        this.busyWorkers = new Set();

        this.taskQueue = [];

        this.pendingTasks = new Map();

        this.statistics = {

            submitted: 0,
            completed: 0,
            failed: 0,
            cancelled: 0

        };

        this.initialized = false;

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        if (this.initialized) {

            return;

        }

        this.initialized = true;

        eventBus.emit(

            "workers:initialized"

        );

    }

    /* ======================================================
       REGISTER WORKER
    ====================================================== */

    register(name, worker) {

        if (!worker) {

            throw new Error(

                "Worker is required."

            );

        }

        this.workers.set(name, worker);

        this.idleWorkers.push(name);

        eventBus.emit(

            "worker:registered",

            {

                name

            }

        );

    }

    /* ======================================================
       REMOVE WORKER
    ====================================================== */

    unregister(name) {

        const worker =

            this.workers.get(name);

        if (!worker) {

            return false;

        }

        worker.terminate?.();

        this.workers.delete(name);

        this.busyWorkers.delete(name);

        this.idleWorkers =

            this.idleWorkers.filter(

                w => w !== name

            );

        eventBus.emit(

            "worker:removed",

            {

                name

            }

        );

        return true;

    }

    /* ======================================================
       GET WORKER
    ====================================================== */

    getWorker(name) {

        return this.workers.get(name);

    }

    /* ======================================================
       AVAILABLE
    ====================================================== */

    availableWorker() {

        if (

            this.idleWorkers.length === 0

        ) {

            return null;

        }

        return this.idleWorkers.shift();

    }

    /* ======================================================
       RELEASE
    ====================================================== */

    releaseWorker(name) {

        if (

            !this.workers.has(name)

        ) {

            return;

        }

        this.busyWorkers.delete(name);

        if (

            !this.idleWorkers.includes(name)

        ) {

            this.idleWorkers.push(name);

        }

        this.processQueue();

    }

    /* ======================================================
       SUBMIT TASK
    ====================================================== */

    submit(type, payload = {}) {

        return new Promise(

            (resolve, reject) => {

                const id =

                    crypto.randomUUID();

                const task = {

                    id,

                    type,

                    payload,

                    resolve,

                    reject,

                    created:

                        Date.now()

                };

                this.statistics.submitted++;

                this.taskQueue.push(task);

                this.processQueue();

            }

        );

    }

    /* ======================================================
       PROCESS QUEUE
    ====================================================== */

    processQueue() {

        if (

            this.taskQueue.length === 0

        ) {

            return;

        }

        const workerName =

            this.availableWorker();

        if (!workerName) {

            return;

        }

        const worker =

            this.workers.get(

                workerName

            );

        const task =

            this.taskQueue.shift();

        this.busyWorkers.add(

            workerName

        );

        this.pendingTasks.set(

            task.id,

            {

                worker: workerName,

                task

            }

        );

        const timeout =

            setTimeout(() => {

                this.failTask(

                    task.id,

                    new Error(

                        "Worker timeout."

                    )

                );

            },

            this.taskTimeout

        );

        worker.onmessage =

            event => {

                clearTimeout(

                    timeout

                );

                this.completeTask(

                    task.id,

                    event.data

                );

            };

        worker.onerror =

            error => {

                clearTimeout(

                    timeout

                );

                this.failTask(

                    task.id,

                    error

                );

            };

        worker.postMessage({

            id: task.id,

            type: task.type,

            payload: task.payload

        });

    }

    /* ======================================================
       COMPLETE
    ====================================================== */

    completeTask(id, result) {

        const pending =

            this.pendingTasks.get(id);

        if (!pending) {

            return;

        }

        pending.task.resolve(result);

        this.statistics.completed++;

        this.pendingTasks.delete(id);

        this.releaseWorker(

            pending.worker

        );

        eventBus.emit(

            "worker:completed",

            {

                id

            }

        );

    }

    /* ======================================================
       FAIL
    ====================================================== */

    failTask(id, error) {

        const pending =

            this.pendingTasks.get(id);

        if (!pending) {

            return;

        }

        pending.task.reject(error);

        this.statistics.failed++;

        this.pendingTasks.delete(id);

        this.releaseWorker(

            pending.worker

        );

        Logger?.error?.(

            error

        );

        eventBus.emit(

            "worker:failed",

            {

                id,

                error

            }

        );

    }

    /* ======================================================
       CANCEL
    ====================================================== */

    cancel(taskId) {

        const pending =

            this.pendingTasks.get(

                taskId

            );

        if (!pending) {

            return false;

        }

        pending.task.reject(

            new Error(

                "Task cancelled."

            )

        );

        this.pendingTasks.delete(

            taskId

        );

        this.statistics.cancelled++;

        this.releaseWorker(

            pending.worker

        );

        return true;

    }

    /* ======================================================
       WAITING TASKS
    ====================================================== */

    queuedTasks() {

        return this.taskQueue.length;

    }

    /* ======================================================
       ACTIVE TASKS
    ====================================================== */

    runningTasks() {

        return this.pendingTasks.size;

    }

    /* ======================================================
       WORKER COUNT
    ====================================================== */

    workerCount() {

        return this.workers.size;

    }

    /* ======================================================
       STATUS
    ====================================================== */

    status() {

        return {

            workers:

                this.workerCount(),

            idle:

                this.idleWorkers.length,

            busy:

                this.busyWorkers.size,

            queued:

                this.queuedTasks(),

            running:

                this.runningTasks(),

            statistics:

                {

                    ...this.statistics

                }

        };

    }

    /* ======================================================
       SHUTDOWN
    ====================================================== */

    shutdown() {

        for (

            const worker

            of this.workers.values()

        ) {

            worker.terminate();

        }

        this.workers.clear();

        this.idleWorkers = [];

        this.busyWorkers.clear();

        this.taskQueue = [];

        this.pendingTasks.clear();

        eventBus.emit(

            "workers:shutdown"

        );

    }

}

window.WorkerManager = WorkerManager;
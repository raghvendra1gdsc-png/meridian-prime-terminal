/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Scheduler

   Handles:
   - Periodic jobs
   - One-time jobs
   - Pause/Resume
   - Job lifecycle
========================================================== */

"use strict";


class Scheduler {


    constructor() {


        this.jobs = new Map();


        this.running = false;


    }


    /* ======================================================
       START
    ====================================================== */

    start() {

        this.running = true;

    }


    /* ======================================================
       STOP
    ====================================================== */

    stop() {

        this.running = false;

        for (const job of this.jobs.values()) {

            clearInterval(job.timer);

            clearTimeout(job.timer);

        }

        this.jobs.clear();

    }


    /* ======================================================
       ADD INTERVAL JOB
    ====================================================== */

    every(name, interval, callback) {

        this.remove(name);

        const timer = setInterval(() => {

            if (!this.running) {

                return;

            }

            try {

                callback();

            }

            catch (error) {

                console.error(

                    `[Scheduler] ${name}`,

                    error

                );

            }

        }, interval);

        this.jobs.set(name, {

            name,

            type: "interval",

            interval,

            callback,

            timer,

            createdAt: Date.now()

        });

        return this.jobs.get(name);

    }


    /* ======================================================
       ADD TIMEOUT JOB
    ====================================================== */

    once(name, delay, callback) {

        this.remove(name);

        const timer = setTimeout(() => {

            try {

                callback();

            }

            finally {

                this.jobs.delete(name);

            }

        }, delay);

        this.jobs.set(name, {

            name,

            type: "timeout",

            delay,

            callback,

            timer,

            createdAt: Date.now()

        });

        return this.jobs.get(name);

    }


    /* ======================================================
       REMOVE JOB
    ====================================================== */

    remove(name) {

        const job = this.jobs.get(name);

        if (!job) {

            return false;

        }

        clearInterval(job.timer);

        clearTimeout(job.timer);

        this.jobs.delete(name);

        return true;

    }


    /* ======================================================
       PAUSE
    ====================================================== */

    pause() {

        this.running = false;

    }


    /* ======================================================
       RESUME
    ====================================================== */

    resume() {

        this.running = true;

    }


    /* ======================================================
       EXISTS
    ====================================================== */

    has(name) {

        return this.jobs.has(name);

    }


    /* ======================================================
       GET JOB
    ====================================================== */

    get(name) {

        return this.jobs.get(name) || null;

    }


    /* ======================================================
       LIST JOBS
    ====================================================== */

    list() {

        return Array.from(this.jobs.values());

    }


    /* ======================================================
       CLEAR
    ====================================================== */

    clear() {

        for (const name of this.jobs.keys()) {

            this.remove(name);

        }

    }


    /* ======================================================
       STATUS
    ====================================================== */

    status() {

        return {

            running: this.running,

            jobs: this.jobs.size

        };

    }

}


window.Scheduler = Scheduler;
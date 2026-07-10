/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Replay Engine

   Responsibilities
   - Replay historical candles
   - Play / Pause / Stop
   - Variable playback speed
   - Seek support
   - EventBus integration
========================================================== */

"use strict";

class ReplayEngine {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.data = [];

        this.index = 0;

        this.timer = null;

        this.running = false;

        this.speed =
            options.speed ?? 1000;

    }

    /* ======================================================
       LOAD
    ====================================================== */

    load(candles = []) {

        this.stop();

        this.data = [...candles];

        this.index = 0;

        this.emit(
            "replay:loaded",
            this.data.length
        );

    }

    /* ======================================================
       PLAYBACK
    ====================================================== */

    play() {

        if (

            this.running ||

            !this.data.length

        ) {

            return;

        }

        this.running = true;

        this.emit("replay:start");

        this.timer = setInterval(

            () => this.step(),

            this.speed

        );

    }

    pause() {

        if (!this.running) {

            return;

        }

        this.running = false;

        clearInterval(this.timer);

        this.timer = null;

        this.emit("replay:pause");

    }

    stop() {

        clearInterval(this.timer);

        this.timer = null;

        this.running = false;

        this.index = 0;

        this.emit("replay:stop");

    }

    /* ======================================================
       STEP
    ====================================================== */

    step() {

        if (

            this.index >= this.data.length

        ) {

            this.stop();

            this.emit("replay:finished");

            return;

        }

        const candle =
            this.data[this.index];

        this.emit(

            "market:candle",

            candle

        );

        this.emit(

            "replay:tick",

            {

                index: this.index,

                candle

            }

        );

        this.index++;

    }

    /* ======================================================
       SEEK
    ====================================================== */

    seek(index) {

        index = Math.max(

            0,

            Math.min(

                index,

                this.data.length - 1

            )

        );

        this.index = index;

        this.emit(

            "replay:seek",

            index

        );

    }

    next() {

        if (

            this.index <

            this.data.length - 1

        ) {

            this.seek(

                this.index + 1

            );

        }

    }

    previous() {

        if (this.index > 0) {

            this.seek(

                this.index - 1

            );

        }

    }

    /* ======================================================
       SPEED
    ====================================================== */

    setSpeed(milliseconds) {

        this.speed =

            Math.max(

                1,

                milliseconds

            );

        if (this.running) {

            this.pause();

            this.play();

        }

    }

    getSpeed() {

        return this.speed;

    }

    /* ======================================================
       STATUS
    ====================================================== */

    current() {

        return this.data[this.index] ?? null;

    }

    progress() {

        if (!this.data.length) {

            return 0;

        }

        return this.index /

            this.data.length;

    }

    isRunning() {

        return this.running;

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    emit(event, payload) {

        this.eventBus?.emit?.(

            event,

            payload

        );

    }

}

window.ReplayEngine = ReplayEngine;
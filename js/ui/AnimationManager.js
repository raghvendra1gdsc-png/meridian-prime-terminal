/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Animation Manager
========================================================== */

"use strict";

class AnimationManager {

    constructor() {

        this.enabled = true;

        this.defaultDuration = 300;

        this.activeAnimations = new Set();

    }

    /* ======================================================
       ENABLE / DISABLE
    ====================================================== */

    enable() {

        this.enabled = true;

    }

    disable() {

        this.enabled = false;

    }

    /* ======================================================
       PLAY
    ====================================================== */

    play(element, animation, duration = this.defaultDuration) {

        if (!this.enabled || !element) {

            return Promise.resolve();

        }

        return new Promise(resolve => {

            const id = crypto.randomUUID();

            this.activeAnimations.add(id);

            element.style.animationDuration =

                `${duration}ms`;

            element.classList.add(animation);

            const finish = () => {

                element.classList.remove(animation);

                element.removeEventListener(

                    "animationend",

                    finish

                );

                this.activeAnimations.delete(id);

                resolve();

            };

            element.addEventListener(

                "animationend",

                finish,

                { once: true }

            );

        });

    }

    /* ======================================================
       FADE IN
    ====================================================== */

    fadeIn(element) {

        if (!element) return;

        element.style.display = "";

        return this.play(

            element,

            "fade-in"

        );

    }

    /* ======================================================
       FADE OUT
    ====================================================== */

    fadeOut(element) {

        if (!element) return;

        return this.play(

            element,

            "fade-out"

        ).then(() => {

            element.style.display = "none";

        });

    }

    /* ======================================================
       SLIDE IN
    ====================================================== */

    slideIn(element) {

        return this.play(

            element,

            "slide-in"

        );

    }

    /* ======================================================
       SLIDE OUT
    ====================================================== */

    slideOut(element) {

        return this.play(

            element,

            "slide-out"

        );

    }

    /* ======================================================
       SCALE IN
    ====================================================== */

    scaleIn(element) {

        return this.play(

            element,

            "scale-in"

        );

    }

    /* ======================================================
       SCALE OUT
    ====================================================== */

    scaleOut(element) {

        return this.play(

            element,

            "scale-out"

        );

    }

    /* ======================================================
       SHAKE
    ====================================================== */

    shake(element) {

        return this.play(

            element,

            "shake",

            450

        );

    }

    /* ======================================================
       PULSE
    ====================================================== */

    pulse(element) {

        return this.play(

            element,

            "pulse",

            700

        );

    }

    /* ======================================================
       FLASH
    ====================================================== */

    flash(element) {

        return this.play(

            element,

            "flash",

            500

        );

    }

    /* ======================================================
       STOP
    ====================================================== */

    stop(element) {

        if (!element) {

            return;

        }

        element.style.animation = "";

    }

    /* ======================================================
       ACTIVE COUNT
    ====================================================== */

    activeCount() {

        return this.activeAnimations.size;

    }

    /* ======================================================
       RESET
    ====================================================== */

    reset() {

        this.activeAnimations.clear();

    }

}

window.AnimationManager = AnimationManager;
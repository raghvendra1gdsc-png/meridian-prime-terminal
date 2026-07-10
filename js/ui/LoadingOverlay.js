/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Loading Overlay
========================================================== */

"use strict";

class LoadingOverlay {

    constructor() {

        this.overlay = null;

        this.messageElement = null;

        this.progressElement = null;

        this.activeTasks = new Set();

        this.visible = false;

        this.initialize();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.overlay = document.createElement("div");

        this.overlay.className = "loading-overlay";

        this.overlay.innerHTML = `

            <div class="loading-dialog">

                <div class="loading-spinner"></div>

                <div class="loading-message">
                    Loading...
                </div>

                <progress
                    class="loading-progress"
                    value="0"
                    max="100">
                </progress>

            </div>

        `;

        document.body.appendChild(this.overlay);

        this.messageElement =

            this.overlay.querySelector(

                ".loading-message"

            );

        this.progressElement =

            this.overlay.querySelector(

                ".loading-progress"

            );

        this.hide();

    }

    /* ======================================================
       SHOW
    ====================================================== */

    show(message = "Loading...") {

        this.visible = true;

        this.message(message);

        this.progress(0);

        this.overlay.style.display = "flex";

        eventBus.emit(

            "loading:show"

        );

    }

    /* ======================================================
       HIDE
    ====================================================== */

    hide() {

        this.visible = false;

        this.overlay.style.display = "none";

        eventBus.emit(

            "loading:hide"

        );

    }

    /* ======================================================
       MESSAGE
    ====================================================== */

    message(text) {

        this.messageElement.textContent = text;

    }

    /* ======================================================
       PROGRESS
    ====================================================== */

    progress(value) {

        this.progressElement.value =

            Math.max(

                0,

                Math.min(100, value)

            );

    }

    /* ======================================================
       START TASK
    ====================================================== */

    startTask(id, message = "Loading...") {

        this.activeTasks.add(id);

        this.show(message);

    }

    /* ======================================================
       FINISH TASK
    ====================================================== */

    finishTask(id) {

        this.activeTasks.delete(id);

        if (

            this.activeTasks.size === 0

        ) {

            this.hide();

        }

    }

    /* ======================================================
       RESET
    ====================================================== */

    reset() {

        this.activeTasks.clear();

        this.progress(0);

        this.message("Loading...");

        this.hide();

    }

    /* ======================================================
       STATUS
    ====================================================== */

    status() {

        return {

            visible: this.visible,

            activeTasks:

                [...this.activeTasks],

            count:

                this.activeTasks.size

        };

    }

}
window.LoadingOverlay = LoadingOverlay;
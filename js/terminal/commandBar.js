/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Command Bar

   Handles:
   - Command input
   - Command history navigation
   - Terminal execution
========================================================== */

"use strict";

class CommandBar {

    constructor(options = {}) {

        this.terminal =
            options.terminal ?? null;

        this.input =
            options.inputElement ?? null;

        this.history = [];

        this.historyIndex = -1;

        this.enabled = true;
    }


    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        if (!this.input) {

            throw new Error(
                "Command input element not found."
            );

        }

        this.attachEvents();

        return this;
    }


    /* ======================================================
       EVENTS
    ====================================================== */

    attachEvents() {

        this.input.addEventListener(

            "keydown",

            event => {

                switch (event.key) {

                    case "Enter":

                        event.preventDefault();

                        this.submit();

                        break;

                    case "ArrowUp":

                        event.preventDefault();

                        this.previousCommand();

                        break;

                    case "ArrowDown":

                        event.preventDefault();

                        this.nextCommand();

                        break;

                    case "Escape":

                        this.clearInput();

                        break;

                }

            }

        );

    }


    /* ======================================================
       SUBMIT
    ====================================================== */

    submit() {

        if (!this.enabled) {

            return;

        }

        const command =

            this.input.value.trim();

        if (!command) {

            return;

        }

        this.history.push(command);

        this.historyIndex =

            this.history.length;

        if (this.terminal) {

            this.terminal.execute(command);

        }

        this.clearInput();

    }


    /* ======================================================
       HISTORY
    ====================================================== */

    previousCommand() {

        if (!this.history.length) {

            return;

        }

        this.historyIndex =

            Math.max(

                0,

                this.historyIndex - 1

            );

        this.input.value =

            this.history[this.historyIndex];

    }


    nextCommand() {

        if (!this.history.length) {

            return;

        }

        this.historyIndex =

            Math.min(

                this.history.length,

                this.historyIndex + 1

            );

        if (

            this.historyIndex ===

            this.history.length

        ) {

            this.input.value = "";

            return;

        }

        this.input.value =

            this.history[this.historyIndex];

    }


    /* ======================================================
       INPUT
    ====================================================== */

    clearInput() {

        this.input.value = "";

    }


    focus() {

        this.input.focus();

    }


    setValue(value) {

        this.input.value = value;

    }


    getValue() {

        return this.input.value;

    }


    /* ======================================================
       ENABLE / DISABLE
    ====================================================== */

    enable() {

        this.enabled = true;

        this.input.disabled = false;

    }


    disable() {

        this.enabled = false;

        this.input.disabled = true;

    }


    /* ======================================================
       CLEAR HISTORY
    ====================================================== */

    clearHistory() {

        this.history = [];

        this.historyIndex = -1;

    }

}

window.CommandBar = CommandBar;
/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Keyboard Shortcuts

   Handles:
   - Global keyboard shortcuts
   - Terminal focus
   - Dashboard actions
========================================================== */

"use strict";

class KeyboardShortcuts {

    constructor(options = {}) {

        this.terminal =
            options.terminal ?? null;

        this.commandBar =
            options.commandBar ?? null;

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.enabled = true;

        this.shortcuts = new Map();
    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.registerDefaults();

        document.addEventListener(

            "keydown",

            this.handleKeyDown.bind(this)

        );

        return this;
    }

    /* ======================================================
       REGISTER
    ====================================================== */

    register(keys, callback) {

        this.shortcuts.set(

            keys.toUpperCase(),

            callback

        );
    }

    unregister(keys) {

        this.shortcuts.delete(

            keys.toUpperCase()

        );
    }

    /* ======================================================
       DEFAULT SHORTCUTS
    ====================================================== */

    registerDefaults() {

        this.register(

            "CTRL+L",

            () => {

                if (this.terminal) {

                    this.terminal.clear();

                }

            }

        );

        this.register(

            "CTRL+K",

            () => {

                if (this.commandBar) {

                    this.commandBar.focus();

                }

            }

        );

        this.register(

            "CTRL+R",

            () => {

                if (

                    this.eventBus &&

                    this.eventBus.emit

                ) {

                    this.eventBus.emit(

                        "market:refresh"

                    );

                }

            }

        );

        this.register(

            "CTRL+P",

            () => {

                if (

                    this.eventBus &&

                    this.eventBus.emit

                ) {

                    this.eventBus.emit(

                        "portfolio:refresh"

                    );

                }

            }

        );

        this.register(

            "CTRL+SHIFT+S",

            () => {

                if (

                    this.eventBus &&

                    this.eventBus.emit

                ) {

                    this.eventBus.emit(

                        "scanner:start"

                    );

                }

            }

        );

    }

    /* ======================================================
       KEY HANDLER
    ====================================================== */

    handleKeyDown(event) {

        if (!this.enabled) {

            return;

        }

        const keys = [];

        if (event.ctrlKey) {

            keys.push("CTRL");

        }

        if (event.shiftKey) {

            keys.push("SHIFT");

        }

        if (event.altKey) {

            keys.push("ALT");

        }

        keys.push(

            event.key.toUpperCase()

        );

        const combination =

            keys.join("+");

        const action =

            this.shortcuts.get(

                combination

            );

        if (!action) {

            return;

        }

        event.preventDefault();

        try {

            action(event);

        }

        catch (error) {

            console.error(

                "Shortcut Error:",

                error

            );

        }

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
       LIST
    ====================================================== */

    getShortcuts() {

        return Array.from(

            this.shortcuts.keys()

        );

    }

}

window.KeyboardShortcuts = KeyboardShortcuts;
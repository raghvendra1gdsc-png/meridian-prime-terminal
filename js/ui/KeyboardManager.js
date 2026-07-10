/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Keyboard Manager
========================================================== */

"use strict";

class KeyboardManager {

    constructor() {

        this.shortcuts = new Map();

        this.enabled = true;

        this.initialize();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        document.addEventListener(

            "keydown",

            event => this.handle(event)

        );

    }

    /* ======================================================
       REGISTER
    ====================================================== */

    register(shortcut, callback, description = "") {

        this.shortcuts.set(

            shortcut.toLowerCase(),

            {

                callback,

                description

            }

        );

    }

    /* ======================================================
       UNREGISTER
    ====================================================== */

    unregister(shortcut) {

        this.shortcuts.delete(

            shortcut.toLowerCase()

        );

    }

    /* ======================================================
       HANDLE
    ====================================================== */

    handle(event) {

        if (!this.enabled) {

            return;

        }

        const shortcut = this.buildShortcut(event);

        const action = this.shortcuts.get(shortcut);

        if (!action) {

            return;

        }

        event.preventDefault();

        try {

            action.callback(event);

        }

        catch (e) {

            logger.error(e);

        }

        eventBus.emit(

            "keyboard:shortcut",

            shortcut

        );

    }

    /* ======================================================
       BUILD SHORTCUT
    ====================================================== */

    buildShortcut(event) {

        const keys = [];

        if (event.ctrlKey) {

            keys.push("ctrl");

        }

        if (event.shiftKey) {

            keys.push("shift");

        }

        if (event.altKey) {

            keys.push("alt");

        }

        if (event.metaKey) {

            keys.push("meta");

        }

        keys.push(

            event.key.toLowerCase()

        );

        return keys.join("+");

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

    toggle() {

        this.enabled = !this.enabled;

    }

    /* ======================================================
       LIST
    ====================================================== */

    list() {

        return Array.from(

            this.shortcuts.entries()

        ).map(

            ([shortcut, value]) => ({

                shortcut,

                description:

                    value.description

            })

        );

    }

    /* ======================================================
       CLEAR
    ====================================================== */

    clear() {

        this.shortcuts.clear();

    }

}

window.KeyboardManager = KeyboardManager;
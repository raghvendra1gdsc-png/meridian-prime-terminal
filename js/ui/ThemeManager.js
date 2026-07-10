/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Theme Manager
========================================================== */

"use strict";

class ThemeManager {

    constructor(storageKey = "jpmc-theme") {

        this.storageKey = storageKey;

        this.currentTheme = "dark";

        this.availableThemes = [

            "dark",

            "light",

            "midnight",

            "terminal"

        ];

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.load();

        this.apply(this.currentTheme);

    }

    /* ======================================================
       APPLY THEME
    ====================================================== */

    apply(theme) {

        if (!this.availableThemes.includes(theme)) {

            logger.warn(

                `Unknown theme: ${theme}`

            );

            return;

        }

        document.body.setAttribute(

            "data-theme",

            theme

        );

        this.currentTheme = theme;

        this.save();

        eventBus.emit(

            "theme:changed",

            theme

        );

    }

    /* ======================================================
       TOGGLE
    ====================================================== */

    toggle() {

        if (

            this.currentTheme === "dark"

        ) {

            this.apply("light");

        }

        else {

            this.apply("dark");

        }

    }

    /* ======================================================
       REGISTER CUSTOM
    ====================================================== */

    register(name) {

        if (

            !this.availableThemes.includes(name)

        ) {

            this.availableThemes.push(name);

        }

    }

    /* ======================================================
       GET
    ====================================================== */

    current() {

        return this.currentTheme;

    }

    themes() {

        return [...this.availableThemes];

    }

    /* ======================================================
       SAVE
    ====================================================== */

    save() {

        localStorage.setItem(

            this.storageKey,

            this.currentTheme

        );

    }

    /* ======================================================
       LOAD
    ====================================================== */

    load() {

        const saved =

            localStorage.getItem(

                this.storageKey

            );

        if (

            saved &&

            this.availableThemes.includes(saved)

        ) {

            this.currentTheme = saved;

        }

    }

}
window.ThemeManager = ThemeManager;
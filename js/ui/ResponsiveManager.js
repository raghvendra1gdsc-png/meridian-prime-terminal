/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Responsive Manager
========================================================== */

"use strict";

class ResponsiveManager {

    constructor() {

        this.breakpoints = {

            mobile: 768,

            tablet: 1024,

            desktop: 1440

        };

        this.current = null;

        this.listeners = [];

        this.initialize();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.update();

        window.addEventListener(

            "resize",

            () => this.update()

        );

        window.addEventListener(

            "orientationchange",

            () => this.update()

        );

    }

    /* ======================================================
       UPDATE
    ====================================================== */

    update() {

        const previous = this.current;

        this.current = this.detect();

        if (previous !== this.current) {

            document.body.setAttribute(

                "data-device",

                this.current

            );

            eventBus.emit(

                "responsive:change",

                this.current

            );

            this.listeners.forEach(

                listener => listener(this.current)

            );

        }

    }

    /* ======================================================
       DETECT
    ====================================================== */

    detect() {

        const width = window.innerWidth;

        if (width < this.breakpoints.mobile) {

            return "mobile";

        }

        if (width < this.breakpoints.tablet) {

            return "tablet";

        }

        return "desktop";

    }

    /* ======================================================
       CURRENT
    ====================================================== */

    device() {

        return this.current;

    }

    /* ======================================================
       HELPERS
    ====================================================== */

    isMobile() {

        return this.current === "mobile";

    }

    isTablet() {

        return this.current === "tablet";

    }

    isDesktop() {

        return this.current === "desktop";

    }

    /* ======================================================
       ORIENTATION
    ====================================================== */

    orientation() {

        return

            window.innerWidth >

            window.innerHeight

            ? "landscape"

            : "portrait";

    }

    /* ======================================================
       LISTEN
    ====================================================== */

    onChange(callback) {

        if (

            typeof callback ===

            "function"

        ) {

            this.listeners.push(

                callback

            );

        }

    }

    /* ======================================================
       REMOVE LISTENER
    ====================================================== */

    removeListener(callback) {

        this.listeners =

            this.listeners.filter(

                fn => fn !== callback

            );

    }

    /* ======================================================
       BREAKPOINT
    ====================================================== */

    setBreakpoint(name, value) {

        this.breakpoints[name] = value;

        this.update();

    }

    /* ======================================================
       INFO
    ====================================================== */

    info() {

        return {

            device: this.device(),

            orientation:

                this.orientation(),

            width:

                window.innerWidth,

            height:

                window.innerHeight,

            breakpoints:

                {

                    ...this.breakpoints

                }

        };

    }

}

window.ResponsiveManager = ResponsiveManager;
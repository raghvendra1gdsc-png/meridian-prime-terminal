/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Window Manager
========================================================== */

"use strict";

class WindowManager {

    constructor() {

        this.windows = new Map();

        this.activeWindow = null;

        this.zIndex = 100;

    }

    /* ======================================================
       REGISTER
    ====================================================== */

    register(id, element) {

        if (!element) {

            return;

        }

        this.windows.set(id, {

            id,

            element,

            minimized: false,

            maximized: false,

            visible: true

        });

        element.style.zIndex = ++this.zIndex;

        this.focus(id);

    }

    /* ======================================================
       UNREGISTER
    ====================================================== */

    unregister(id) {

        this.windows.delete(id);

        if (this.activeWindow === id) {

            this.activeWindow = null;

        }

    }

    /* ======================================================
       FOCUS
    ====================================================== */

    focus(id) {

        const windowObj = this.windows.get(id);

        if (!windowObj) {

            return;

        }

        this.activeWindow = id;

        windowObj.element.style.zIndex = ++this.zIndex;

        eventBus.emit(

            "window:focus",

            id

        );

    }

    /* ======================================================
       SHOW
    ====================================================== */

    show(id) {

        const windowObj = this.windows.get(id);

        if (!windowObj) {

            return;

        }

        windowObj.visible = true;

        windowObj.element.style.display = "";

        this.focus(id);

    }

    /* ======================================================
       HIDE
    ====================================================== */

    hide(id) {

        const windowObj = this.windows.get(id);

        if (!windowObj) {

            return;

        }

        windowObj.visible = false;

        windowObj.element.style.display = "none";

    }

    /* ======================================================
       MINIMIZE
    ====================================================== */

    minimize(id) {

        const windowObj = this.windows.get(id);

        if (!windowObj) {

            return;

        }

        windowObj.minimized = true;

        windowObj.element.classList.add(

            "window-minimized"

        );

        eventBus.emit(

            "window:minimized",

            id

        );

    }

    /* ======================================================
       RESTORE
    ====================================================== */

    restore(id) {

        const windowObj = this.windows.get(id);

        if (!windowObj) {

            return;

        }

        windowObj.minimized = false;

        windowObj.maximized = false;

        windowObj.element.classList.remove(

            "window-minimized",

            "window-maximized"

        );

        eventBus.emit(

            "window:restored",

            id

        );

    }

    /* ======================================================
       MAXIMIZE
    ====================================================== */

    maximize(id) {

        const windowObj = this.windows.get(id);

        if (!windowObj) {

            return;

        }

        windowObj.maximized = true;

        windowObj.element.classList.add(

            "window-maximized"

        );

        this.focus(id);

        eventBus.emit(

            "window:maximized",

            id

        );

    }

    /* ======================================================
       TOGGLE MAXIMIZE
    ====================================================== */

    toggleMaximize(id) {

        const windowObj = this.windows.get(id);

        if (!windowObj) {

            return;

        }

        if (windowObj.maximized) {

            this.restore(id);

        }

        else {

            this.maximize(id);

        }

    }

    /* ======================================================
       CLOSE
    ====================================================== */

    close(id) {

        const windowObj = this.windows.get(id);

        if (!windowObj) {

            return;

        }

        windowObj.element.remove();

        this.unregister(id);

        eventBus.emit(

            "window:closed",

            id

        );

    }

    /* ======================================================
       GET WINDOW
    ====================================================== */

    get(id) {

        return this.windows.get(id);

    }

    /* ======================================================
       GET ALL
    ====================================================== */

    getAll() {

        return [...this.windows.values()];

    }

    /* ======================================================
       CASCADE
    ====================================================== */

    cascade() {

        let x = 20;

        let y = 20;

        for (const win of this.windows.values()) {

            win.element.style.left = `${x}px`;

            win.element.style.top = `${y}px`;

            x += 30;

            y += 30;

        }

    }

    /* ======================================================
       TILE
    ====================================================== */

    tile() {

        const list = [...this.windows.values()];

        const width = 100 / Math.max(list.length, 1);

        list.forEach((win, index) => {

            win.element.style.left = `${index * width}%`;

            win.element.style.top = "0";

            win.element.style.width = `${width}%`;

            win.element.style.height = "100%";

        });

    }

    /* ======================================================
       STATS
    ====================================================== */

    stats() {

        return {

            total: this.windows.size,

            active: this.activeWindow

        };

    }

}

window.WindowManager = WindowManager;
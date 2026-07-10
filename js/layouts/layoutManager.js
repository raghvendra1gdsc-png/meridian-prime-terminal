/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Layout Manager

   Responsibilities
   - Register panels
   - Add/remove panels
   - Show/hide panels
   - Save/restore layouts
   - Resize notifications
========================================================== */

"use strict";

class LayoutManager {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.container =
            options.container ??
            document.body;

        this.panels = new Map();

        this.activeLayout = "default";

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.registerEvents();

        return this;

    }

    /* ======================================================
       PANEL REGISTRATION
    ====================================================== */

    register(id, component) {

        if (!id || !component) {

            return false;

        }

        this.panels.set(id, {

            id,

            component,

            visible: true

        });

        return true;

    }

    unregister(id) {

        const panel = this.panels.get(id);

        if (!panel) {

            return false;

        }

        panel.component?.destroy?.();

        this.panels.delete(id);

        return true;

    }

    /* ======================================================
       PANEL MANAGEMENT
    ====================================================== */

    add(id) {

        const panel = this.panels.get(id);

        if (!panel) {

            return false;

        }

        const node =

            typeof panel.component.render === "function"

                ? panel.component.render()

                : panel.component;

        if (

            node instanceof HTMLElement &&

            !this.container.contains(node)

        ) {

            this.container.appendChild(node);

        }

        panel.visible = true;

        this.emit("layout:panel-added", id);

        return true;

    }

    remove(id) {

        const panel = this.panels.get(id);

        if (!panel) {

            return false;

        }

        panel.component?.destroy?.();

        panel.visible = false;

        this.emit("layout:panel-removed", id);

        return true;

    }

    show(id) {

        const panel = this.panels.get(id);

        if (!panel) return;

        panel.component?.show?.();

        panel.visible = true;

    }

    hide(id) {

        const panel = this.panels.get(id);

        if (!panel) return;

        panel.component?.hide?.();

        panel.visible = false;

    }

    toggle(id) {

        const panel = this.panels.get(id);

        if (!panel) return;

        panel.visible

            ? this.hide(id)

            : this.show(id);

    }

    /* ======================================================
       LAYOUT SAVE / LOAD
    ====================================================== */

    save(name = "default") {

        const state = [];

        this.panels.forEach(panel => {

            state.push({

                id: panel.id,

                visible: panel.visible

            });

        });

        localStorage.setItem(

            `layout:${name}`,

            JSON.stringify(state)

        );

        this.activeLayout = name;

    }

    load(name = "default") {

        const raw =

            localStorage.getItem(

                `layout:${name}`

            );

        if (!raw) {

            return;

        }

        try {

            const state =

                JSON.parse(raw);

            state.forEach(item => {

                if (item.visible) {

                    this.show(item.id);

                }

                else {

                    this.hide(item.id);

                }

            });

            this.activeLayout = name;

        }

        catch (error) {

            console.error(

                "Layout load failed",

                error

            );

        }

    }

    /* ======================================================
       REFRESH
    ====================================================== */

    refresh() {

        this.panels.forEach(panel => {

            panel.component?.refresh?.();

        });

    }

    resize() {

        this.panels.forEach(panel => {

            panel.component?.resize?.();

        });

    }

    /* ======================================================
       GETTERS
    ====================================================== */

    get(id) {

        return this.panels.get(id);

    }

    getAll() {

        return Array.from(

            this.panels.values()

        );

    }

    clear() {

        this.panels.forEach(panel => {

            panel.component?.destroy?.();

        });

        this.panels.clear();

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    registerEvents() {

        if (!this.eventBus?.on) {

            return;

        }

        this.eventBus.on(

            "layout:refresh",

            () => this.refresh()

        );

        this.eventBus.on(

            "layout:resize",

            () => this.resize()

        );

        this.eventBus.on(

            "layout:save",

            name => this.save(name)

        );

        this.eventBus.on(

            "layout:load",

            name => this.load(name)

        );

    }

    emit(event, payload) {

        this.eventBus?.emit?.(

            event,

            payload

        );

    }

    /* ======================================================
       STATUS
    ====================================================== */

    status() {

        return {

            layout: this.activeLayout,

            panels: this.panels.size

        };

    }

}

window.LayoutManager = LayoutManager;
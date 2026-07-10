/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Workspace Manager

   Responsibilities
   - Multiple workspaces
   - Save / Load
   - Rename
   - Delete
   - Persist to localStorage
========================================================== */

"use strict";

class WorkspaceManager {

    constructor(options = {}) {

        this.layoutManager =
            options.layoutManager ??
            null;

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.storageKey =
            options.storageKey ??
            "jpmc.workspaces";

        this.current =
            "Default";

        this.workspaces =
            new Map();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.loadAll();

        if (!this.workspaces.has("Default")) {

            this.create("Default");

        }

        this.switch("Default");

        this.registerEvents();

        return this;

    }

    /* ======================================================
       CREATE
    ====================================================== */

    create(name) {

        if (

            !name ||

            this.workspaces.has(name)

        ) {

            return false;

        }

        this.workspaces.set(name, {

            name,

            created: Date.now(),

            updated: Date.now()

        });

        this.persist();

        this.emit(

            "workspace:created",

            name

        );

        return true;

    }

    /* ======================================================
       DELETE
    ====================================================== */

    remove(name) {

        if (

            name === "Default"

        ) {

            return false;

        }

        if (

            !this.workspaces.has(name)

        ) {

            return false;

        }

        this.workspaces.delete(name);

        localStorage.removeItem(

            `layout:${name}`

        );

        if (

            this.current === name

        ) {

            this.switch("Default");

        }

        this.persist();

        this.emit(

            "workspace:removed",

            name

        );

        return true;

    }

    /* ======================================================
       RENAME
    ====================================================== */

    rename(oldName, newName) {

        if (

            !this.workspaces.has(oldName) ||

            this.workspaces.has(newName)

        ) {

            return false;

        }

        const workspace =

            this.workspaces.get(oldName);

        workspace.name = newName;

        workspace.updated = Date.now();

        this.workspaces.delete(oldName);

        this.workspaces.set(

            newName,

            workspace

        );

        const layout =

            localStorage.getItem(

                `layout:${oldName}`

            );

        if (layout) {

            localStorage.setItem(

                `layout:${newName}`,

                layout

            );

            localStorage.removeItem(

                `layout:${oldName}`

            );

        }

        if (

            this.current === oldName

        ) {

            this.current = newName;

        }

        this.persist();

        return true;

    }

    /* ======================================================
       SAVE
    ====================================================== */

    save() {

        this.layoutManager?.save(

            this.current

        );

        const workspace =

            this.workspaces.get(

                this.current

            );

        if (workspace) {

            workspace.updated = Date.now();

        }

        this.persist();

        this.emit(

            "workspace:saved",

            this.current

        );

    }

    /* ======================================================
       SWITCH
    ====================================================== */

    switch(name) {

        if (

            !this.workspaces.has(name)

        ) {

            return false;

        }

        this.layoutManager?.load(name);

        this.current = name;

        this.emit(

            "workspace:changed",

            name

        );

        return true;

    }

    /* ======================================================
       GETTERS
    ====================================================== */

    list() {

        return Array.from(

            this.workspaces.values()

        );

    }

    getCurrent() {

        return this.current;

    }

    exists(name) {

        return this.workspaces.has(name);

    }

    /* ======================================================
       STORAGE
    ====================================================== */

    persist() {

        localStorage.setItem(

            this.storageKey,

            JSON.stringify(

                this.list()

            )

        );

    }

    loadAll() {

        const raw =

            localStorage.getItem(

                this.storageKey

            );

        if (!raw) {

            return;

        }

        try {

            const workspaces =

                JSON.parse(raw);

            workspaces.forEach(

                workspace => {

                    this.workspaces.set(

                        workspace.name,

                        workspace

                    );

                }

            );

        }

        catch (error) {

            console.error(

                "Workspace load failed",

                error

            );

        }

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    registerEvents() {

        if (

            !this.eventBus?.on

        ) {

            return;

        }

        this.eventBus.on(

            "workspace:save",

            () => this.save()

        );

        this.eventBus.on(

            "workspace:switch",

            name => this.switch(name)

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

            current: this.current,

            count: this.workspaces.size

        };

    }

}

window.WorkspaceManager = WorkspaceManager;
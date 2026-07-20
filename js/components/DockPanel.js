/* ==========================================================
   
   Dock Panel
========================================================== */

"use strict";

class DockPanel extends Panel {

    constructor(options = {}) {

        super(options);

        this.dockState = "floating";

        this.dockContainer = null;

        this.group = null;

        this.tabGroup = null;

        this.snapMargin = 20;

        this.isDocked = false;

        this.isFloating = true;

        this.isDraggingDock = false;

        this.dropTargets = [];

        this.initializeDockPanel();

    }

    /* ==========================================
       INITIALIZE
    ========================================== */

    initializeDockPanel() {

        this.root.classList.add("jp-dock-panel");

        this.createDockOverlay();

        this.attachDockEvents();

    }

    /* ==========================================
       DOCK OVERLAY
    ========================================== */

    createDockOverlay() {

        this.dockOverlay = document.createElement("div");

        this.dockOverlay.className = "jp-dock-overlay";

        this.dockOverlay.style.display = "none";

        this.root.appendChild(this.dockOverlay);

    }

    /* ==========================================
       EVENTS
    ========================================== */

    attachDockEvents() {

        this.on("move", () => {

            this.checkSnap();

        });

    }

    /* ==========================================
       GET STATE
    ========================================== */

    getDockState() {

        return this.dockState;

    }

    /* ==========================================
       SET STATE
    ========================================== */

    setDockState(state) {

        this.dockState = state;

        this.emit("dockState", state);

    }

    /* ==========================================================
       DOCK LEFT
    ========================================================== */

    dockLeft(container = document.body) {

        this.prepareDock(container);

        this.root.classList.remove(
            "jp-dock-right",
            "jp-dock-top",
            "jp-dock-bottom",
            "jp-floating"
        );

        this.root.classList.add("jp-dock-left");

        this.root.style.left = "0px";
        this.root.style.top = "0px";
        this.root.style.width = "25%";
        this.root.style.height = "100%";

        this.setDockState("left");

    }

    /* ==========================================================
       DOCK RIGHT
    ========================================================== */

    dockRight(container = document.body) {

        this.prepareDock(container);

        this.root.classList.remove(
            "jp-dock-left",
            "jp-dock-top",
            "jp-dock-bottom",
            "jp-floating"
        );

        this.root.classList.add("jp-dock-right");

        this.root.style.left = "75%";
        this.root.style.top = "0px";
        this.root.style.width = "25%";
        this.root.style.height = "100%";

        this.setDockState("right");

    }

    /* ==========================================================
       DOCK TOP
    ========================================================== */

    dockTop(container = document.body) {

        this.prepareDock(container);

        this.root.classList.remove(
            "jp-dock-left",
            "jp-dock-right",
            "jp-dock-bottom",
            "jp-floating"
        );

        this.root.classList.add("jp-dock-top");

        this.root.style.left = "0px";
        this.root.style.top = "0px";
        this.root.style.width = "100%";
        this.root.style.height = "30%";

        this.setDockState("top");

    }

    /* ==========================================================
       DOCK BOTTOM
    ========================================================== */

    dockBottom(container = document.body) {

        this.prepareDock(container);

        this.root.classList.remove(
            "jp-dock-left",
            "jp-dock-right",
            "jp-dock-top",
            "jp-floating"
        );

        this.root.classList.add("jp-dock-bottom");

        this.root.style.left = "0px";
        this.root.style.top = "70%";
        this.root.style.width = "100%";
        this.root.style.height = "30%";

        this.setDockState("bottom");

    }

    /* ==========================================================
       COMMON DOCK SETUP
    ========================================================== */

    prepareDock(container) {

        this.dockContainer = container;

        this.isDocked = true;

        this.isFloating = false;

        if (this.root.parentNode !== container) {

            container.appendChild(this.root);

        }

        this.emit("dock", {

            state: this.dockState

        });

    }

    /* ==========================================================
       FLOAT PANEL
    ========================================================== */

    float() {

        this.root.classList.remove(
            "jp-dock-left",
            "jp-dock-right",
            "jp-dock-top",
            "jp-dock-bottom"
        );

        this.root.classList.add("jp-floating");

        this.isDocked = false;

        this.isFloating = true;

        this.setDockState("floating");

        if (this.lastFloatingBounds) {

            this.restoreFloatingBounds();

        }

        this.emit("float");

    }

    /* ==========================================================
       SAVE FLOATING POSITION
    ========================================================== */

    saveFloatingBounds() {

        this.lastFloatingBounds = {

            left: this.root.offsetLeft,

            top: this.root.offsetTop,

            width: this.root.offsetWidth,

            height: this.root.offsetHeight

        };

    }

    /* ==========================================================
       RESTORE FLOATING POSITION
    ========================================================== */

    restoreFloatingBounds() {

        if (!this.lastFloatingBounds) return;

        const b = this.lastFloatingBounds;

        this.root.style.left = b.left + "px";

        this.root.style.top = b.top + "px";

        this.root.style.width = b.width + "px";

        this.root.style.height = b.height + "px";

    }

    /* ==========================================================
       SNAP DETECTION
    ========================================================== */

    checkSnap() {

        if (!this.isFloating) return;

        const rect = this.root.getBoundingClientRect();

        const margin = this.snapMargin;

        if (rect.left <= margin) {

            this.showDockPreview("left");

            return;

        }

        if (window.innerWidth - rect.right <= margin) {

            this.showDockPreview("right");

            return;

        }

        if (rect.top <= margin) {

            this.showDockPreview("top");

            return;

        }

        if (window.innerHeight - rect.bottom <= margin) {

            this.showDockPreview("bottom");

            return;

        }

        this.hideDockPreview();

    }

    /* ==========================================================
       DOCK PREVIEW
    ========================================================== */

    showDockPreview(direction) {

        this.dockOverlay.style.display = "block";

        this.dockOverlay.className =

            "jp-dock-overlay jp-preview-" + direction;

    }

    /* ==========================================================
       HIDE PREVIEW
    ========================================================== */

    hideDockPreview() {

        this.dockOverlay.style.display = "none";

    }

    /* ==========================================================
       AUTO SNAP
    ========================================================== */

    enableAutoSnap() {

        this.on("move", () => {

            this.checkSnap();

        });

        this.root.addEventListener("mouseup", () => {

            const rect = this.root.getBoundingClientRect();

            const margin = this.snapMargin;

            if (rect.left <= margin) {

                this.snap("left");

            }

            else if (window.innerWidth - rect.right <= margin) {

                this.snap("right");

            }

            else if (rect.top <= margin) {

                this.snap("top");

            }

            else if (window.innerHeight - rect.bottom <= margin) {

                this.snap("bottom");

            }

            this.hideDockPreview();

        });

    }

    /* ==========================================================
       DRAG GHOST
    ========================================================== */

    createDragGhost() {

        if (this.dragGhost) return;

        this.dragGhost = document.createElement("div");

        this.dragGhost.className = "jp-drag-ghost";

        this.dragGhost.innerHTML = this.title;

        document.body.appendChild(this.dragGhost);

    }

    showDragGhost(x, y) {

        this.createDragGhost();

        this.dragGhost.style.display = "flex";

        this.dragGhost.style.left = x + 12 + "px";

        this.dragGhost.style.top = y + 12 + "px";

    }

    moveDragGhost(x, y) {

        if (!this.dragGhost) return;

        this.dragGhost.style.left = x + 12 + "px";

        this.dragGhost.style.top = y + 12 + "px";

    }

    hideDragGhost() {

        if (!this.dragGhost) return;

        this.dragGhost.style.display = "none";

    }

    /* ==========================================================
       DROP TARGETS
    ========================================================== */

    registerDropTarget(element, position) {

        this.dropTargets.push({ element, position });

    }

    clearDropTargets() {

        this.dropTargets = [];

    }

    findDropTarget(x, y) {

        for (const target of this.dropTargets) {

            const rect = target.element.getBoundingClientRect();

            if (

                x >= rect.left &&
                x <= rect.right &&
                y >= rect.top &&
                y <= rect.bottom

            ) {

                return target;

            }

        }

        return null;

    }

    /* ==========================================================
       DROP HIGHLIGHT
    ========================================================== */

    highlightDropTarget(target) {

        this.clearHighlights();

        if (!target) return;

        target.element.classList.add("jp-drop-highlight");

    }

    clearHighlights() {

        this.dropTargets.forEach(target => {

            target.element.classList.remove("jp-drop-highlight");

        });

    }

    /* ==========================================================
       DRAG PREVIEW
    ========================================================== */

    enableDragPreview() {

        this.header.addEventListener("mousedown", () => {

            this.isDraggingDock = true;

        });

        document.addEventListener("mousemove", event => {

            if (!this.isDraggingDock) return;

            this.showDragGhost(event.clientX, event.clientY);

            const target = this.findDropTarget(event.clientX, event.clientY);

            this.highlightDropTarget(target);

        });

        document.addEventListener("mouseup", event => {

            if (!this.isDraggingDock) return;

            this.isDraggingDock = false;

            this.hideDragGhost();

            const target = this.findDropTarget(event.clientX, event.clientY);

            if (target) {

                this.snap(target.position);

            }

            this.clearHighlights();

        });

    }

    /* ==========================================================
       ANIMATE DOCK
    ========================================================== */

    animateDock() {

        this.root.classList.add("jp-docking");

        setTimeout(() => {

            this.root.classList.remove("jp-docking");

        }, 250);

    }

    /* ==========================================================
       SNAP
    ========================================================== */

    snap(position) {

        this.animateDock();

        this.saveFloatingBounds();

        switch (position) {

            case "left":

                this.dockLeft();

                break;

            case "right":

                this.dockRight();

                break;

            case "top":

                this.dockTop();

                break;

            case "bottom":

                this.dockBottom();

                break;

        }

    }

    /* ==========================================================
       TAB GROUPS
    ========================================================== */

    createTabGroup() {

        if (this.tabContainer) return;

        this.tabContainer = document.createElement("div");

        this.tabContainer.className = "jp-tab-container";

        this.tabBar = document.createElement("div");

        this.tabBar.className = "jp-tab-bar";

        this.tabContent = document.createElement("div");

        this.tabContent.className = "jp-tab-content";

        this.tabContainer.appendChild(this.tabBar);

        this.tabContainer.appendChild(this.tabContent);

        this.body.innerHTML = "";

        this.body.appendChild(this.tabContainer);

        this.tabs = [];

        this.activeTab = null;

    }

    /* ==========================================================
       ADD TAB
    ========================================================== */

    addTab(id, title, content) {

        if (!this.tabContainer) {

            this.createTabGroup();

        }

        const tab = document.createElement("button");

        tab.className = "jp-tab";

        tab.textContent = title;

        tab.dataset.id = id;

        const panel = document.createElement("div");

        panel.className = "jp-tab-panel";

        panel.dataset.id = id;

        panel.style.display = "none";

        if (typeof content === "string") {

            panel.innerHTML = content;

        } else if (content instanceof Node) {

            panel.appendChild(content);

        }

        tab.addEventListener("click", () => {

            this.activateTab(id);

        });

        this.tabBar.appendChild(tab);

        this.tabContent.appendChild(panel);

        this.tabs.push({ id, tab, panel });

        if (this.tabs.length === 1) {

            this.activateTab(id);

        }

    }

    /* ==========================================================
       ACTIVATE TAB
    ========================================================== */

    activateTab(id) {

        this.tabs.forEach(item => {

            item.tab.classList.remove("active");

            item.panel.style.display = "none";

        });

        const target = this.tabs.find(tab => tab.id === id);

        if (!target) return;

        target.tab.classList.add("active");

        target.panel.style.display = "block";

        this.activeTab = id;

        this.emit("tabChanged", { id });

    }

    /* ==========================================================
       REMOVE TAB
    ========================================================== */

    removeTab(id) {

        const index = this.tabs.findIndex(tab => tab.id === id);

        if (index === -1) return;

        const target = this.tabs[index];

        target.tab.remove();

        target.panel.remove();

        this.tabs.splice(index, 1);

        if (this.activeTab === id && this.tabs.length) {

            this.activateTab(this.tabs[0].id);

        }

    }

    /* ==========================================================
       SPLIT PANEL
    ========================================================== */

    split(direction = "horizontal") {

        this.root.classList.add(

            direction === "horizontal"
                ? "jp-split-horizontal"
                : "jp-split-vertical"

        );

        this.emit("split", { direction });

    }

    /* ==========================================================
       MERGE PANEL
    ========================================================== */

    merge(panel) {

        this.emit("merge", {

            source: panel,

            target: this

        });

    }

    /* ==========================================================
       GET ACTIVE TAB
    ========================================================== */

    getActiveTab() {

        return this.activeTab;

    }

    /* ==========================================================
       SERIALIZATION
    ========================================================== */

    serializeDockState() {

        return {

            id: this.id,

            title: this.title,

            dockState: this.dockState,

            floating: this.isFloating,

            docked: this.isDocked,

            position: this.getPosition(),

            size: this.getSize(),

            activeTab: this.activeTab,

            tabs: this.tabs
                ? this.tabs.map(tab => ({
                    id: tab.id,
                    title: tab.tab.textContent
                }))
                : []

        };

    }

    /* ==========================================================
       RESTORE
    ========================================================== */

    restoreDockState(state) {

        if (!state) return;

        this.setPosition(state.position.x, state.position.y);

        this.setSize(state.size.width, state.size.height);

        switch (state.dockState) {

            case "left":

                this.dockLeft();

                break;

            case "right":

                this.dockRight();

                break;

            case "top":

                this.dockTop();

                break;

            case "bottom":

                this.dockBottom();

                break;

            default:

                this.float();

        }

        if (state.activeTab && this.tabs) {

            this.activateTab(state.activeTab);

        }

    }

    /* ==========================================================
       WINDOW MANAGER
    ========================================================== */

    attachWindowManager(manager) {

        this.windowManager = manager;

    }

    detachWindowManager() {

        this.windowManager = null;

    }

    /* ==========================================================
       REQUEST FOCUS
    ========================================================== */

    requestFocus() {

        if (

            this.windowManager &&
            typeof this.windowManager.focusPanel === "function"

        ) {

            this.windowManager.focusPanel(this);

        }

    }

    /* ==========================================================
       REQUEST CLOSE
    ========================================================== */

    requestClose() {

        if (

            this.windowManager &&
            typeof this.windowManager.closePanel === "function"

        ) {

            this.windowManager.closePanel(this);

        } else {

            this.close();

        }

    }

    /* ==========================================================
       RESET
    ========================================================== */

    resetDock() {

        this.float();

        this.clearDropTargets();

        this.clearHighlights();

    }

    /* ==========================================================
       DESTROY
    ========================================================== */

    destroy() {

        this.clearDropTargets();

        this.hideDragGhost();

        this.detachWindowManager();

        super.destroy();

    }

}

/* ==========================================================
   EXPORTS
========================================================== */

window.DockPanel = DockPanel;
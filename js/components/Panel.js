/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Institutional Panel Component
   Part 1
========================================================== */

"use strict";

/* ==========================================================
   PANEL CLASS
========================================================== */

class Panel {

    constructor(options = {}) {

        this.id = options.id || `panel-${Date.now()}`;

        this.title = options.title || "Panel";

        this.icon = options.icon || "";

        this.width = options.width || 400;

        this.height = options.height || 300;

        this.minWidth = options.minWidth || 250;

        this.minHeight = options.minHeight || 150;

        this.maxWidth = options.maxWidth || Infinity;

        this.maxHeight = options.maxHeight || Infinity;

        this.x = options.x || 0;

        this.y = options.y || 0;

        this.resizable = options.resizable !== false;

        this.draggable = options.draggable !== false;

        this.closable = options.closable !== false;

        this.maximizable = options.maximizable !== false;

        this.collapsible = options.collapsible !== false;

        this.loading = false;

        this.error = false;

        this.collapsed = false;

        this.maximized = false;

        this.fullscreen = false;

        this.visible = true;

        this.content = null;

        this.toolbarItems = [];

        this.status = "";

        this.events = {};

        this.create();

        this.restoreState();

    }

    /* ======================================================
       CREATE PANEL
    ====================================================== */

    create() {

        this.root = document.createElement("div");

        this.root.className = "jp-panel";

        this.root.id = this.id;

        this.root.style.width = this.width + "px";

        this.root.style.height = this.height + "px";

        this.root.style.left = this.x + "px";

        this.root.style.top = this.y + "px";

        /* -----------------------------
           HEADER
        ----------------------------- */

        this.header = document.createElement("div");

        this.header.className = "jp-panel-header";

        /* -----------------------------
           ICON
        ----------------------------- */

        this.iconElement = document.createElement("span");

        this.iconElement.className = "jp-panel-icon";

        this.iconElement.innerHTML = this.icon;

        /* -----------------------------
           TITLE
        ----------------------------- */

        this.titleElement = document.createElement("span");

        this.titleElement.className = "jp-panel-title";

        this.titleElement.textContent = this.title;

        /* -----------------------------
           STATUS
        ----------------------------- */

        this.statusElement = document.createElement("span");

        this.statusElement.className = "jp-panel-status";

        /* -----------------------------
           TOOLBAR
        ----------------------------- */

        this.toolbar = document.createElement("div");

        this.toolbar.className = "jp-panel-toolbar";

        /* -----------------------------
           BODY
        ----------------------------- */

        this.body = document.createElement("div");

        this.body.className = "jp-panel-body";

        /* -----------------------------
           FOOTER
        ----------------------------- */

        this.footer = document.createElement("div");

        this.footer.className = "jp-panel-footer";

        /* -----------------------------
           LOADING OVERLAY
        ----------------------------- */

        this.loadingOverlay = document.createElement("div");

        this.loadingOverlay.className = "jp-loading-overlay";

        this.loadingOverlay.innerHTML =

            `<div class="jp-spinner"></div>
             <span>Loading...</span>`;

        this.loadingOverlay.style.display = "none";

        /* -----------------------------
           ERROR OVERLAY
        ----------------------------- */

        this.errorOverlay = document.createElement("div");

        this.errorOverlay.className = "jp-error-overlay";

        this.errorOverlay.style.display = "none";

        this.errorOverlay.innerHTML =

            `<h3>Error</h3>
             <p></p>`;

        /* -----------------------------
           BUILD DOM
        ----------------------------- */

        this.header.appendChild(this.iconElement);

        this.header.appendChild(this.titleElement);

        this.header.appendChild(this.statusElement);

        this.header.appendChild(this.toolbar);

        this.root.appendChild(this.header);

        this.root.appendChild(this.body);

        this.root.appendChild(this.footer);

        this.root.appendChild(this.loadingOverlay);

        this.root.appendChild(this.errorOverlay);

        /* -----------------------------
           ACTION BUTTONS
        ----------------------------- */

        this.createButtons();

        /* -----------------------------
           EVENTS
        ----------------------------- */

        this.attachEvents();

    }

    /* ======================================================
       CREATE HEADER BUTTONS
    ====================================================== */

    createButtons() {

        this.buttonContainer =

            document.createElement("div");

        this.buttonContainer.className =

            "jp-panel-buttons";

        this.header.appendChild(

            this.buttonContainer

        );

    }

}
/* ======================================================
   HEADER BUTTONS
====================================================== */

createHeaderButton(icon, title, callback) ;{

    const button = document.createElement("button");

    button.className = "jp-panel-button";

    button.type = "button";

    button.innerHTML = icon;

    button.title = title;

    button.addEventListener("click", e => {

        e.stopPropagation();

        callback.call(this);

    });

    this.buttonContainer.appendChild(button);

    return button;

}

/* ======================================================
   DEFAULT BUTTONS
====================================================== */

initializeButtons(); {

    if (this.collapsible) {

        this.collapseButton = this.createHeaderButton(

            "▾",

            "Collapse",

            this.toggleCollapse

        );

    }

    if (this.maximizable) {

        this.maximizeButton = this.createHeaderButton(

            "□",

            "Maximize",

            this.toggleMaximize

        );

    }

    if (this.closable) {

        this.closeButton = this.createHeaderButton(

            "✕",

            "Close",

            this.close

        );

    }

}

/* ======================================================
   EVENTS
====================================================== */

attachEvents() ;{

    this.initializeButtons();

    if (this.draggable) {

        this.enableDragging();

    }

    this.attachKeyboard();

}

/* ======================================================
   DRAGGING
====================================================== */

enableDragging() ;{

    let dragging = false;

    let startX = 0;

    let startY = 0;

    let originX = 0;

    let originY = 0;

    this.header.addEventListener("mousedown", event => {

        if (

            event.target.closest(".jp-panel-button")

        ) {

            return;

        }

        dragging = true;

        startX = event.clientX;

        startY = event.clientY;

        originX = this.root.offsetLeft;

        originY = this.root.offsetTop;

        document.body.classList.add(

            "jp-dragging"

        );

    });

    document.addEventListener("mousemove", event => {

        if (!dragging) return;

        const dx =

            event.clientX - startX;

        const dy =

            event.clientY - startY;

        this.root.style.left =

            originX + dx + "px";

        this.root.style.top =

            originY + dy + "px";

        this.emit(

            "move",

            {

                x: originX + dx,

                y: originY + dy

            }

        );

    });

    document.addEventListener("mouseup", () => {

        if (!dragging) return;

        dragging = false;

        document.body.classList.remove(

            "jp-dragging"

        );

        this.saveState();

    });

}

/* ======================================================
   KEYBOARD
====================================================== */

attachKeyboard(); {

    this.root.tabIndex = 0;

    this.root.addEventListener(

        "keydown",

        event => {

            switch (event.key) {

                case "Escape":

                    if (this.fullscreen) {

                        this.toggleFullscreen();

                    }

                    break;

                case "F11":

                    event.preventDefault();

                    this.toggleFullscreen();

                    break;

            }

        }

    );

}

/* ======================================================
   EVENT EMITTER
====================================================== */

on(event, callback); {

    if (!this.events[event]) {

        this.events[event] = [];

    }

    this.events[event].push(callback);

}

off(event, callback); {

    if (!this.events[event]) return;

    this.events[event] =

        this.events[event]

        .filter(fn => fn !== callback);

}

emit(event, payload = {}) ;{

    if (!this.events[event]) return;

    this.events[event]

        .forEach(fn =>

            fn(payload)

        );

}/* ======================================================
   RESIZE SYSTEM
====================================================== */

enableResizing() ;{

    if (!this.resizable) return;

    const directions = [

        "n",
        "s",
        "e",
        "w",
        "ne",
        "nw",
        "se",
        "sw"

    ];

    this.resizeHandles = {};

    directions.forEach(direction => {

        const handle = document.createElement("div");

        handle.className =
            `jp-resize-handle jp-resize-${direction}`;

        this.root.appendChild(handle);

        this.resizeHandles[direction] = handle;

        this.attachResizeHandle(handle, direction);

    });

}

/* ======================================================
   ATTACH RESIZE HANDLE
====================================================== */

attachResizeHandle(handle, direction); {

    let resizing = false;

    let startX = 0;

    let startY = 0;

    let startWidth = 0;

    let startHeight = 0;

    let startLeft = 0;

    let startTop = 0;

    handle.addEventListener("mousedown", event => {

        event.preventDefault();

        event.stopPropagation();

        resizing = true;

        startX = event.clientX;

        startY = event.clientY;

        startWidth = this.root.offsetWidth;

        startHeight = this.root.offsetHeight;

        startLeft = this.root.offsetLeft;

        startTop = this.root.offsetTop;

        document.body.classList.add("jp-resizing");

    });

    document.addEventListener("mousemove", event => {

        if (!resizing) return;

        const dx = event.clientX - startX;

        const dy = event.clientY - startY;

        this.performResize(

            direction,

            dx,

            dy,

            startWidth,

            startHeight,

            startLeft,

            startTop

        );

    });

    document.addEventListener("mouseup", () => {

        if (!resizing) return;

        resizing = false;

        document.body.classList.remove(

            "jp-resizing"

        );

        this.saveState();

        this.emit("resize", {

            width: this.root.offsetWidth,

            height: this.root.offsetHeight

        });

    });

}

/* ======================================================
   RESIZE LOGIC
====================================================== */

performResize(

    direction,

    dx,

    dy,

    width,

    height,

    left,

    top

) ;{

    let newWidth = width;

    let newHeight = height;

    let newLeft = left;

    let newTop = top;

    if (direction.includes("e")) {

        newWidth = width + dx;

    }

    if (direction.includes("s")) {

        newHeight = height + dy;

    }

    if (direction.includes("w")) {

        newWidth = width - dx;

        newLeft = left + dx;

    }

    if (direction.includes("n")) {

        newHeight = height - dy;

        newTop = top + dy;

    }

    newWidth = Math.max(

        this.minWidth,

        Math.min(

            this.maxWidth,

            newWidth

        )

    );

    newHeight = Math.max(

        this.minHeight,

        Math.min(

            this.maxHeight,

            newHeight

        )

    );

    this.root.style.width =

        newWidth + "px";

    this.root.style.height =

        newHeight + "px";

    this.root.style.left =

        newLeft + "px";

    this.root.style.top =

        newTop + "px";

}

/* ======================================================
   ENABLE PANEL
====================================================== */

initializePanel(); {

    this.enableDragging();

    this.enableResizing();

}

/* ======================================================
   SIZE HELPERS
====================================================== */

setSize(width, height) ;{

    width = Math.max(

        this.minWidth,

        width

    );

    height = Math.max(

        this.minHeight,

        height

    );

    this.root.style.width =

        width + "px";

    this.root.style.height =

        height + "px";

    this.saveState();

}

getSize() ;{

    return {

        width: this.root.offsetWidth,

        height: this.root.offsetHeight

    };

}

/* ======================================================
   POSITION HELPERS
====================================================== */

setPosition(x, y) ;{

    this.root.style.left = x + "px";

    this.root.style.top = y + "px";

    this.saveState();

}

getPosition() ;{

    return {

        x: this.root.offsetLeft,

        y: this.root.offsetTop

    };

}/* ======================================================
   COLLAPSE
====================================================== */

collapse() ;{

    if (this.collapsed) return;

    this.previousHeight = this.root.offsetHeight;

    this.body.style.display = "none";

    this.footer.style.display = "none";

    this.root.style.height =

        this.header.offsetHeight + "px";

    this.collapsed = true;

    if (this.collapseButton) {

        this.collapseButton.innerHTML = "▸";

        this.collapseButton.title = "Expand";

    }

    this.emit("collapse");

    this.saveState();

}

expand() ;{

    if (!this.collapsed) return;

    this.body.style.display = "";

    this.footer.style.display = "";

    this.root.style.height =

        this.previousHeight + "px";

    this.collapsed = false;

    if (this.collapseButton) {

        this.collapseButton.innerHTML = "▾";

        this.collapseButton.title = "Collapse";

    }

    this.emit("expand");

    this.saveState();

}

toggleCollapse() ;{

    if (this.collapsed) {

        this.expand();

    } else {

        this.collapse();

    }

}

/* ======================================================
   MAXIMIZE
====================================================== */

maximize(); {

    if (this.maximized) return;

    this.restoreBounds = {

        left: this.root.offsetLeft,

        top: this.root.offsetTop,

        width: this.root.offsetWidth,

        height: this.root.offsetHeight

    };

    this.root.style.left = "0px";

    this.root.style.top = "0px";

    this.root.style.width =

        window.innerWidth + "px";

    this.root.style.height =

        window.innerHeight + "px";

    this.maximized = true;

    if (this.maximizeButton) {

        this.maximizeButton.innerHTML = "❐";

        this.maximizeButton.title = "Restore";

    }

    this.emit("maximize");

    this.saveState();

}

restore() ;{

    if (!this.maximized) return;

    const b = this.restoreBounds;

    this.root.style.left =

        b.left + "px";

    this.root.style.top =

        b.top + "px";

    this.root.style.width =

        b.width + "px";

    this.root.style.height =

        b.height + "px";

    this.maximized = false;

    if (this.maximizeButton) {

        this.maximizeButton.innerHTML = "□";

        this.maximizeButton.title = "Maximize";

    }

    this.emit("restore");

    this.saveState();

}

toggleMaximize() ;{

    if (this.maximized) {

        this.restore();

    } else {

        this.maximize();

    }

}

/* ======================================================
   FULLSCREEN
====================================================== */

toggleFullscreen(); {

    if (!document.fullscreenElement) {

        this.root.requestFullscreen()

            .then(() => {

                this.fullscreen = true;

                this.emit("fullscreen");

            })

            .catch(() => {});

    } else {

        document.exitFullscreen()

            .then(() => {

                this.fullscreen = false;

                this.emit("exitFullscreen");

            });

    }

}

/* ======================================================
   VISIBILITY
====================================================== */

show(); {

    this.visible = true;

    this.root.style.display = "";

    this.emit("show");

}

hide() ;{

    this.visible = false;

    this.root.style.display = "none";

    this.emit("hide");

}

toggle() ;{

    this.visible ?

        this.hide()

        :

        this.show();

}

/* ======================================================
   CLOSE
====================================================== */

close() ;{

    this.hide();

    this.emit("close");

}
/* ======================================================
   LOADING OVERLAY
====================================================== */

showLoading(message = "Loading...") ;{

    this.loading = true;

    this.loadingOverlay.style.display = "flex";

    const text = this.loadingOverlay.querySelector("span");

    if (text) {

        text.textContent = message;

    }

    this.root.classList.add("jp-panel-loading");

    this.emit("loading", { message });

}

hideLoading() ;{

    this.loading = false;

    this.loadingOverlay.style.display = "none";

    this.root.classList.remove("jp-panel-loading");

    this.emit("loaded");

}

/* ======================================================
   ERROR OVERLAY
====================================================== */

showError(message = "Unknown Error") ;{

    this.error = true;

    this.errorOverlay.style.display = "flex";

    const paragraph = this.errorOverlay.querySelector("p");

    if (paragraph) {

        paragraph.textContent = message;

    }

    this.root.classList.add("jp-panel-error");

    this.emit("error", {

        message

    });

}

hideError() ;{

    this.error = false;

    this.errorOverlay.style.display = "none";

    this.root.classList.remove("jp-panel-error");

    this.emit("errorCleared");

}

/* ======================================================
   STATUS BAR
====================================================== */

setStatus(text = "", type = "default") ;{

    this.status = text;

    this.statusElement.textContent = text;

    this.statusElement.className =

        "jp-panel-status jp-status-" + type;

    this.emit("status", {

        text,

        type

    });

}

clearStatus() ;{

    this.status = "";

    this.statusElement.textContent = "";

    this.statusElement.className =

        "jp-panel-status";

}

/* ======================================================
   PROGRESS BAR
====================================================== */

showProgress(value = 0) ;{

    if (!this.progressBar) {

        this.progressBar =

            document.createElement("div");

        this.progressBar.className =

            "jp-panel-progress";

        this.progressFill =

            document.createElement("div");

        this.progressFill.className =

            "jp-panel-progress-fill";

        this.progressBar.appendChild(

            this.progressFill

        );

        this.footer.appendChild(

            this.progressBar

        );

    }

    value = Math.max(

        0,

        Math.min(

            100,

            value

        )

    );

    this.progressFill.style.width =

        value + "%";

    this.progressBar.style.display = "block";

    this.emit("progress", {

        value

    });

}

hideProgress() ;{

    if (!this.progressBar) return;

    this.progressBar.style.display = "none";

}

/* ======================================================
   NOTIFICATION
====================================================== */

notify(

    message,

    type = "info",

    duration = 3000

) ;{

    if (!this.notification) {

        this.notification =

            document.createElement("div");

        this.notification.className =

            "jp-panel-notification";

        this.root.appendChild(

            this.notification

        );

    }

    this.notification.className =

        `jp-panel-notification ${type}`;

    this.notification.textContent =

        message;

    this.notification.style.display =

        "block";

    clearTimeout(

        this.notificationTimer

    );

    this.notificationTimer =

        setTimeout(() => {

            this.notification.style.display =

                "none";

        }, duration);

    this.emit("notify", {

        message,

        type

    });

}

/* ======================================================
   SUCCESS
====================================================== */

success(message); {

    this.notify(

        message,

        "success"

    );

}

/* ======================================================
   WARNING
====================================================== */

warning(message) ;{

    this.notify(

        message,

        "warning"

    );

}

/* ======================================================
   INFO
====================================================== */

info(message) ;{

    this.notify(

        message,

        "info"

    );

}

/* ======================================================
   FAILURE
====================================================== */

failure(message) ;{

    this.notify(

        message,

        "error"

    );

}

/* ======================================================
   BUSY MODE
====================================================== */

setBusy(state = true); {

    this.root.classList.toggle(

        "jp-panel-busy",

        state

    );

    if (state) {

        this.showLoading("Working...");

    } else {

        this.hideLoading();

    }

    this.emit("busy", {

        state

    });

}

/* ======================================================
   SKELETON MODE
====================================================== */

showSkeleton() ;{

    this.body.classList.add(

        "jp-panel-skeleton"

    );

}

hideSkeleton() ;{

    this.body.classList.remove(

        "jp-panel-skeleton"

    );

}
/* ======================================================
   CONTENT MANAGEMENT
====================================================== */

setContent(content) ;{

    this.clearContent();

    if (typeof content === "string") {

        this.body.innerHTML = content;

    } else if (content instanceof Node) {

        this.body.appendChild(content);

    }

    this.content = content;

    this.emit("contentChanged", {

        content

    });

}

appendContent(content); {

    if (typeof content === "string") {

        this.body.insertAdjacentHTML(

            "beforeend",

            content

        );

    }

    else if (content instanceof Node) {

        this.body.appendChild(content);

    }

    this.emit(

        "contentAppended",

        {

            content

        }

    );

}

clearContent() ;{

    this.body.innerHTML = "";

    this.content = null;

    this.emit("contentCleared");

}

/* ======================================================
   TITLE
====================================================== */

setTitle(title); {

    this.title = title;

    this.titleElement.textContent = title;

    this.emit(

        "titleChanged",

        {

            title

        }

    );

}

getTitle() ;{

    return this.title;

}

/* ======================================================
   ICON
====================================================== */

setIcon(icon) ;{

    this.icon = icon;

    this.iconElement.innerHTML = icon;

    this.emit(

        "iconChanged",

        {

            icon

        }

    );

}

/* ======================================================
   FOOTER
====================================================== */

setFooter(content) ;{

    this.footer.innerHTML = "";

    if (typeof content === "string") {

        this.footer.innerHTML = content;

    }

    else if (content instanceof Node) {

        this.footer.appendChild(content);

    }

    this.emit(

        "footerChanged"

    );

}

clearFooter() ;{

    this.footer.innerHTML = "";

}

/* ======================================================
   TOOLBAR
====================================================== */

addToolbarButton({

    id,

    icon = "",

    text = "",

    title = "",

    callback = () => {}

}) ;{

    const button =

        document.createElement(

            "button"

        );

    button.className =

        "jp-toolbar-button";

    button.dataset.id = id;

    button.innerHTML =

        icon || text;

    button.title = title;

    button.addEventListener(

        "click",

        callback

    );

    this.toolbar.appendChild(

        button

    );

    this.toolbarItems.push(

        button

    );

    return button;

}

removeToolbarButton(id) ;{

    const button =

        this.toolbar.querySelector(

            `[data-id="${id}"]`

        );

    if (!button) return;

    button.remove();

    this.toolbarItems =

        this.toolbarItems.filter(

            item =>

                item.dataset.id !== id

        );

}

clearToolbar() ;{

    this.toolbar.innerHTML = "";

    this.toolbarItems = [];

}

/* ======================================================
   REFRESH
====================================================== */

refresh(); {

    this.emit(

        "refresh"

    );

}

/* ======================================================
   CUSTOM CSS
====================================================== */

addClass(className) ;{

    this.root.classList.add(

        className

    );

}

removeClass(className) ;{

    this.root.classList.remove(

        className

    );

}

toggleClass(className) ;{

    this.root.classList.toggle(

        className

    );

}

/* ======================================================
   THEME
====================================================== */

setTheme(theme) ;{

    this.root.dataset.theme =

        theme;

    this.emit(

        "themeChanged",

        {

            theme

        }

    );

}

getTheme(); {

    return

        this.root.dataset.theme ||

        "dark";

}/* ======================================================
   STATE PERSISTENCE
====================================================== */

saveState() ;{

    const state = {

        id: this.id,

        title: this.title,

        x: this.root.offsetLeft,

        y: this.root.offsetTop,

        width: this.root.offsetWidth,

        height: this.root.offsetHeight,

        collapsed: this.collapsed,

        maximized: this.maximized,

        visible: this.visible,

        theme: this.getTheme()

    };

    try {

        localStorage.setItem(

            `jp-panel-${this.id}`,

            JSON.stringify(state)

        );

    }

    catch (error) {

        console.warn(

            "Unable to save panel state.",

            error

        );

    }

}

/* ======================================================
   RESTORE STATE
====================================================== */

restoreState(); {

    try {

        const raw = localStorage.getItem(

            `jp-panel-${this.id}`

        );

        if (!raw) return;

        const state = JSON.parse(raw);

        this.setPosition(

            state.x,

            state.y

        );

        this.setSize(

            state.width,

            state.height

        );

        if (state.theme) {

            this.setTheme(

                state.theme

            );

        }

        if (state.collapsed) {

            this.collapse();

        }

        if (state.maximized) {

            this.maximize();

        }

        if (state.visible === false) {

            this.hide();

        }

        this.emit(

            "stateRestored",

            state

        );

    }

    catch (error) {

        console.warn(

            "Unable to restore panel state.",

            error

        );

    }

}

/* ======================================================
   RESET STATE
====================================================== */

resetState() ;{

    localStorage.removeItem(

        `jp-panel-${this.id}`

    );

}

/* ======================================================
   SERIALIZE
====================================================== */

serialize() ;{

    return {

        id: this.id,

        title: this.title,

        position: this.getPosition(),

        size: this.getSize(),

        visible: this.visible,

        collapsed: this.collapsed,

        maximized: this.maximized,

        theme: this.getTheme()

    };

}

/* ======================================================
   DESERIALIZE
====================================================== */

deserialize(data) ;{

    if (!data) return;

    this.setTitle(

        data.title

    );

    this.setPosition(

        data.position.x,

        data.position.y

    );

    this.setSize(

        data.size.width,

        data.size.height

    );

    this.setTheme(

        data.theme

    );

    if (data.collapsed && !this.collapsed) {

    this.collapse();

}

if (data.maximized && !this.maximized) {

    this.maximize();

}

    if (data.visible === false) {

        this.hide();

    }

}

/* ======================================================
   EXPORT JSON
====================================================== */

exportJSON() ;{

    return JSON.stringify(

        this.serialize(),

        null,

        4

    );

}

/* ======================================================
   IMPORT JSON
====================================================== */

importJSON(json) ;{

    try {

        const data = JSON.parse(

            json

        );

        this.deserialize(

            data

        );

    }

    catch (error) {

        console.error(

            "Invalid panel JSON.",

            error

        );

    }

}

/* ======================================================
   DUPLICATE PANEL
====================================================== */

clone() ;{

    return new Panel(

        this.serialize()

    );

}
/* ======================================================
   ENABLE / DISABLE
====================================================== */

enable(); {

    this.root.classList.remove("jp-panel-disabled");

    this.root.removeAttribute("aria-disabled");

    this.root.style.pointerEvents = "auto";

    this.emit("enabled");

}

disable(); {

    this.root.classList.add("jp-panel-disabled");

    this.root.setAttribute("aria-disabled", "true");

    this.root.style.pointerEvents = "none";

    this.emit("disabled");

}

/* ======================================================
   FOCUS
====================================================== */

focus() ;{

    this.root.focus();

    this.root.classList.add("jp-panel-focused");

    this.emit("focus");

}

blur(); {

    this.root.blur();

    this.root.classList.remove("jp-panel-focused");

    this.emit("blur");

}

/* ======================================================
   ANIMATIONS
====================================================== */

fadeIn(duration = 250) ;{

    this.root.style.opacity = 0;

    this.root.style.display = "";

    this.root.style.transition =

        `opacity ${duration}ms`;

    requestAnimationFrame(() => {

        this.root.style.opacity = 1;

    });

}

fadeOut(duration = 250); {

    this.root.style.transition =

        `opacity ${duration}ms`;

    this.root.style.opacity = 0;

    setTimeout(() => {

        this.root.style.display = "none";

    }, duration);

}

shake(); {

    this.root.classList.add("jp-panel-shake");

    setTimeout(() => {

        this.root.classList.remove(

            "jp-panel-shake"

        );

    }, 500);

}

/* ======================================================
   ACCESSIBILITY
====================================================== */

initializeAccessibility() ;{

    this.root.setAttribute(

        "role",

        "region"

    );

    this.root.setAttribute(

        "aria-label",

        this.title

    );

    this.header.setAttribute(

        "role",

        "banner"

    );

    this.body.setAttribute(

        "role",

        "main"

    );

    this.footer.setAttribute(

        "role",

        "contentinfo"

    );

}

/* ======================================================
   M */
   /* ==========================================================
   EXPORTS
========================================================== */

window.Panel = Panel;
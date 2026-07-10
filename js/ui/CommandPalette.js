/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Command Palette
========================================================== */

"use strict";

class CommandPalette {

    constructor() {

        this.commands = [];

        this.visible = false;

        this.selected = 0;

        this.container = null;

        this.input = null;

        this.results = null;

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        this.createUI();

        this.registerDefaults();

    }

    /* ======================================================
       CREATE UI
    ====================================================== */

    createUI() {

        this.container = document.createElement("div");

        this.container.className = "command-palette hidden";

        this.container.innerHTML = `

            <div class="command-box">

                <input
                    type="text"
                    placeholder="Type a command..."
                    class="command-input"
                />

                <div class="command-results"></div>

            </div>

        `;

        document.body.appendChild(this.container);

        this.input =

            this.container.querySelector(

                ".command-input"

            );

        this.results =

            this.container.querySelector(

                ".command-results"

            );

        this.input.addEventListener(

            "input",

            () => this.search()

        );

        this.input.addEventListener(

            "keydown",

            e => this.keyHandler(e)

        );

    }

    /* ======================================================
       REGISTER COMMAND
    ====================================================== */

    register(command) {

        this.commands.push(command);

    }

    /* ======================================================
       DEFAULT COMMANDS
    ====================================================== */

    registerDefaults() {

        this.register({

            title: "Dashboard",

            keywords: ["home dashboard"],

            action: () =>

                eventBus.emit("dashboard:open")

        });

        this.register({

            title: "News",

            keywords: ["news headlines"],

            action: () =>

                eventBus.emit("news:open")

        });

        this.register({

            title: "Portfolio",

            keywords: ["portfolio holdings"],

            action: () =>

                eventBus.emit("portfolio:open")

        });

        this.register({

            title: "Watchlist",

            keywords: ["watchlist stocks"],

            action: () =>

                eventBus.emit("watchlist:open")

        });

    }

    /* ======================================================
       SEARCH
    ====================================================== */

    search() {

        const query =

            this.input.value.toLowerCase();

        const matches =

            this.commands.filter(cmd =>

                cmd.title

                    .toLowerCase()

                    .includes(query)

                ||

                cmd.keywords.some(k =>

                    k.includes(query)

                )

            );

        this.render(matches);

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render(matches) {

        this.results.innerHTML = "";

        this.selected = 0;

        matches.forEach((cmd, index) => {

            const item =

                document.createElement("div");

            item.className =

                "command-item";

            if (index === 0) {

                item.classList.add("selected");

            }

            item.textContent = cmd.title;

            item.onclick = () => {

                cmd.action();

                this.hide();

            };

            this.results.appendChild(item);

        });

    }

    /* ======================================================
       KEYBOARD
    ====================================================== */

    keyHandler(event) {

        const items =

            [...this.results.children];

        if (!items.length) {

            return;

        }

        if (event.key === "ArrowDown") {

            event.preventDefault();

            items[this.selected].classList.remove("selected");

            this.selected =

                (this.selected + 1) %

                items.length;

            items[this.selected].classList.add("selected");

        }

        if (event.key === "ArrowUp") {

            event.preventDefault();

            items[this.selected].classList.remove("selected");

            this.selected =

                (this.selected - 1 + items.length) %

                items.length;

            items[this.selected].classList.add("selected");

        }

        if (event.key === "Enter") {

            event.preventDefault();

            items[this.selected].click();

        }

        if (event.key === "Escape") {

            this.hide();

        }

    }

    /* ======================================================
       SHOW
    ====================================================== */

    show() {

        this.visible = true;

        this.container.classList.remove("hidden");

        this.input.focus();

        this.input.value = "";

        this.search();

    }

    /* ======================================================
       HIDE
    ====================================================== */

    hide() {

        this.visible = false;

        this.container.classList.add("hidden");

    }

    toggle() {

        this.visible

            ? this.hide()

            : this.show();

    }

}

window.CommandPalette = CommandPalette;
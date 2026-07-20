/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Terminal

   Handles:
   - Command execution
   - Terminal output
   - History
   - EventBus integration
========================================================== */

"use strict";

class Terminal {

    constructor(options = {}) {

        this.eventBus =
            options.eventBus ??
            window.EventBus ??
            null;

        this.outputElement =
            options.outputElement ??
            null;

        this.commandBar =
            options.commandBar ??
            null;

        this.history = [];

        this.maxHistory =
            CONFIG.TERMINAL.MAX_HISTORY;

        this.commands =
            new Map();

        this.running = false;

    }


    /* ======================================================
       START
    ====================================================== */

    start() {

        this.running = true;

        this.log("Terminal started.");

        this.registerBuiltInCommands();

        return this;

    }


    /* ======================================================
       STOP
    ====================================================== */

    stop() {

        this.running = false;

        this.log("Terminal stopped.");

    }


    /* ======================================================
       REGISTER COMMAND
    ====================================================== */

    register(name, handler, description = "") {

        this.commands.set(name, {

            handler,

            description

        });

    }


    /* ======================================================
       EXECUTE
    ====================================================== */

    execute(input = "") {

    if (!this.running) {
        return;
    }

    input = input.trim();

    if (!input) {
        return;
    }

    this.history.push(input);

    if (this.history.length > this.maxHistory) {
        this.history.shift();
    }

    this.log("> " + input);

    const parts = input.split(/\s+/);
    const command = parts.shift();
    const args = parts;

    const entry = this.commands.get(command.toLowerCase());

    if (entry) {

        try {

            const result = entry.handler(args);

            if (result !== undefined) {
                this.log(result);
            }

        }
        catch (e) {

            console.error(e);
            this.error(e.message);

        }

        return;

    }

    if (typeof window.executeCommand === "function") {

        const result = window.executeCommand(input);

        if (result) {
            this.log(result);
        }

        return;

    }

    this.error(`Unknown command: ${command}`);

}

    /* ======================================================
       OUTPUT
    ====================================================== */

    log(message) {

        const line = `[${new Date().toLocaleTimeString()}] ${message}`;

        console.log(line);

        if (this.outputElement) {

            const div = document.createElement("div");

            div.textContent = line;

            this.outputElement.appendChild(div);

            this.outputElement.scrollTop =
                this.outputElement.scrollHeight;

        }

    }


    error(message) {

        this.log("ERROR: " + message);

    }


    clear() {

        if (this.outputElement) {

            this.outputElement.innerHTML = "";

        }

    }


    /* ======================================================
       HISTORY
    ====================================================== */

    getHistory() {

        return [...this.history];

    }


    /* ======================================================
       BUILT-IN COMMANDS
    ====================================================== */

    registerBuiltInCommands() {

        this.register(

            "help",

            () => {

                return Array.from(this.commands.keys())

                    .sort()

                    .join(", ");

            },

            "Show commands"

        );

        this.register(

            "clear",

            () => {

                this.clear();

            },

            "Clear terminal"

        );

        this.register(

            "history",

            () => {

                return this.history.join("\n");

            },

            "Show history"

        );

        this.register(

            "status",

            () => {

                return JSON.stringify({

                    running: this.running,

                    commands: this.commands.size

                }, null, 2);

            },

            "Application status"

        );

    }

}

window.Terminal = Terminal;
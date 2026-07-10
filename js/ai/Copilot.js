/* ==========================================================
   JPMC PORTFOLIO TRACKER
   AI :: Copilot
   The chat interface users interact with. Extends Panel so
   it gets standard chrome (header, drag, resize, collapse)
   for free, and wires its body to an AIManager instance.
========================================================== */

"use strict";

class Copilot extends Panel {

    constructor(options = {}) {

        super({

            id: options.id || "ai-copilot",

            title: options.title || "AI Copilot",

            icon: options.icon || "✦",

            width: options.width || 380,

            height: options.height || 520,

            minWidth: 300,

            minHeight: 360,

            ...options

        });

        this.manager = options.manager || new AIManager(options.managerOptions);

        this.suggestions = options.suggestions || [

            "analyze AAPL",

            "portfolio summary",

            "risk of TSLA",

            "explain RSI",

            "help"

        ];

        this.initializeCopilot();

    }

    /* ==========================================
       INITIALIZE
    ========================================== */

    initializeCopilot() {

        this.root.classList.add("jp-copilot");

        this.buildChatUI();

        this.renderWelcome();

    }

    /* ==========================================
       BUILD CHAT DOM
    ========================================== */

    buildChatUI() {

        this.messageList = document.createElement("div");

        this.messageList.className = "jp-copilot-messages";

        this.suggestionBar = document.createElement("div");

        this.suggestionBar.className = "jp-copilot-suggestions";

        this.renderSuggestions();

        this.inputForm = document.createElement("div");

        this.inputForm.className = "jp-copilot-input-row";

        this.inputField = document.createElement("input");

        this.inputField.type = "text";

        this.inputField.className = "jp-copilot-input";

        this.inputField.placeholder = "Ask about a symbol, risk, strategy...";

        this.sendButton = document.createElement("button");

        this.sendButton.type = "button";

        this.sendButton.className = "jp-copilot-send";

        this.sendButton.textContent = "Send";

        this.inputForm.appendChild(this.inputField);

        this.inputForm.appendChild(this.sendButton);

        this.setContent(this.messageList);

        this.body.appendChild(this.suggestionBar);

        this.setFooter(this.inputForm);

        this.attachChatEvents();

    }

    /* ==========================================
       EVENTS
    ========================================== */

    attachChatEvents() {

        this.sendButton.addEventListener("click", () => {

            this.submitInput();

        });

        this.inputField.addEventListener("keydown", event => {

            if (event.key === "Enter") {

                this.submitInput();

            }

        });

    }

    submitInput() {

        const text = this.inputField.value.trim();

        if (!text) return;

        this.inputField.value = "";

        this.ask(text);

    }

    /* ==========================================
       SUGGESTIONS
    ========================================== */

    renderSuggestions() {

        this.suggestionBar.innerHTML = "";

        this.suggestions.forEach(text => {

            const chip = document.createElement("button");

            chip.type = "button";

            chip.className = "jp-copilot-chip";

            chip.textContent = text;

            chip.addEventListener("click", () => {

                this.ask(text);

            });

            this.suggestionBar.appendChild(chip);

        });

    }

    setSuggestions(suggestions) {

        this.suggestions = suggestions;

        this.renderSuggestions();

    }

    /* ==========================================
       WELCOME MESSAGE
    ========================================== */

    renderWelcome() {

        this.appendMessage(

            "assistant",

            "Hi, I'm your portfolio AI copilot. Ask me to analyze a symbol, " +

            "review risk, build a strategy, or type \"help\" for a full list."

        );

    }

    /* ==========================================
       ASK — main entry point
    ========================================== */

    ask(text) {

        this.appendMessage("user", text);

        this.showThinking();

        window.setTimeout(() => {

            let result;

            try {

                result = this.manager.handle(text);

            } catch (error) {

                console.error("Copilot: AIManager.handle failed.", error);

                result = { text: "Sorry, I hit an error processing that." };

            }

            this.hideThinking();

            this.appendMessage("assistant", result.text);

            this.emit("answered", { input: text, result });

        }, 120);

    }

    /* ==========================================
       MESSAGE RENDERING
    ========================================== */

    appendMessage(role, text) {

        const bubble = document.createElement("div");

        bubble.className = `jp-copilot-message jp-copilot-${role}`;

        const content = document.createElement("div");

        content.className = "jp-copilot-message-text";

        content.textContent = text;

        bubble.appendChild(content);

        this.messageList.appendChild(bubble);

        this.scrollToBottom();

        return bubble;

    }

    showThinking() {

        this.thinkingBubble =

            this.appendMessage("assistant", "Thinking...");

        this.thinkingBubble.classList.add("jp-copilot-thinking");

    }

    hideThinking() {

        if (this.thinkingBubble) {

            this.thinkingBubble.remove();

            this.thinkingBubble = null;

        }

    }

    scrollToBottom() {

        this.messageList.scrollTop = this.messageList.scrollHeight;

    }

    /* ==========================================
       CLEAR CHAT
    ========================================== */

    clearChat() {

        this.messageList.innerHTML = "";

        this.manager.context.clearHistory();

        this.renderWelcome();

    }

    /* ==========================================
       EXTERNAL SYMBOL SYNC
       Call this when the user selects a symbol elsewhere
       in the app so Copilot's context stays in sync.
    ========================================== */

    syncSymbol(symbol) {

        this.manager.context.setSymbol(symbol);

        this.setSuggestions([

            `analyze ${symbol}`,

            `risk of ${symbol}`,

            `news on ${symbol}`,

            `explain signal`

        ]);

    }

}

/* ==========================================================
   EXPORTS
========================================================== */

window.Copilot = Copilot;
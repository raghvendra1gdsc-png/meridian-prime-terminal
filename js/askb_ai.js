/* ==========================================================
   Meridian Prime Terminal - "ASKB" Conversational AI Assistant
   Bloomberg Conversational Agent with Structured Multi-Step Analysis,
   Synthetic BQL Generator & One-Click Terminal Execution
   ========================================================== */

"use strict";

class ASKBController {
    constructor() {
        this.drawer = document.getElementById("askbDrawer");
        this.input = document.getElementById("askbInput");
        this.chatContainer = document.getElementById("askbChatContainer");
        this.isProcessing = false;
        this.conversationHistory = [];

        this.init();
    }

    init() {
        if (!this.input) return;

        this.input.addEventListener("keydown", (e) => {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                this.submitQuery(this.input.value);
            }
        });
    }

    openAssistant(initialQuery = "") {
        if (!this.drawer) return;
        this.drawer.style.display = "flex";
        
        if (initialQuery) {
            if (this.input) this.input.value = initialQuery;
            this.submitQuery(initialQuery);
        } else if (this.conversationHistory.length === 0) {
            this.renderGreeting();
        }

        setTimeout(() => {
            if (this.input) this.input.focus();
        }, 100);
    }

    closeAssistant() {
        if (this.drawer) this.drawer.style.display = "none";
    }

    renderGreeting() {
        if (!this.chatContainer) return;
        this.chatContainer.innerHTML = `
            <div class="askb-message assistant" style="background:rgba(255,170,0,0.04); border:1px solid rgba(255,170,0,0.2); border-radius:6px; padding:14px; margin-bottom:12px;">
                <div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;">
                    <div class="live-dot"></div>
                    <span class="text-amber text-bold font-display" style="font-size:13px; letter-spacing:0.5px;">
                        ASKB // BLOOMBERG PROFESSIONAL CONVERSATIONAL AGENT
                    </span>
                    <span class="status-pill live" style="font-size:8.5px;">BQL REASONING ENGINE</span>
                </div>
                <p style="font-size:11px; line-height:1.5; color:var(--text-secondary); margin-bottom:10px;">
                    I am connected to Meridian Prime's live institutional telemetry: SEC EDGAR XBRL filings, SPLC supply chain trees, Level-2 market depth, EIA energy statistics, and global maritime AIS feeds. Ask natural language questions about equities, credit health, or screening.
                </p>
                <div style="display:flex; flex-direction:column; gap:6px;">
                    <span class="text-dim" style="font-size:9.5px; font-weight:700;">TRY INSTITUTIONAL PROMPTS:</span>
                    <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button class="chip-btn" onclick="window.terminalApp.askbController.submitQuery('Why did JPM move today?')">"Why did JPM move today?"</button>
                        <button class="chip-btn" onclick="window.terminalApp.askbController.submitQuery('Compare TSLA and NVDA debt levels and Altman Z-scores')">"Compare TSLA and NVDA debt"</button>
                        <button class="chip-btn" onclick="window.terminalApp.askbController.submitQuery('Show Apple semiconductor supply chain risks and Taiwan bottlenecks')">"Show AAPL supply chain risks"</button>
                        <button class="chip-btn" onclick="window.terminalApp.askbController.submitQuery('Screen S&P 500 stocks with ROE > 20% and P/E < 25')">"Screen high ROE tech stocks"</button>
                    </div>
                </div>
            </div>
        `;
    }

    async submitQuery(rawQuery) {
        if (!rawQuery || this.isProcessing) return;
        const query = rawQuery.trim();
        if (!query) return;

        this.isProcessing = true;
        if (this.input) this.input.value = "";

        // 1. Append User Message to UI
        this.appendUserMessage(query);

        // 2. Append Loading Typing Indicator
        const loadingId = this.appendLoadingIndicator();

        try {
            const contextSym = window.terminalApp.currentSymbol || "AAPL";
            const response = await window.apiClient.askbQuery(query, contextSym);
            
            // Remove loading indicator
            const loadingEl = document.getElementById(loadingId);
            if (loadingEl) loadingEl.remove();

            // 3. Render Structured Multi-Step Assistant Message
            this.appendAssistantMessage(response);
            this.conversationHistory.push({ query, response });
        } catch (err) {
            console.error("ASKB query failed:", err);
            const loadingEl = document.getElementById(loadingId);
            if (loadingEl) loadingEl.remove();

            this.appendErrorMessage("Failed to process query. Check terminal backend connectivity.");
        } finally {
            this.isProcessing = false;
            if (this.chatContainer) {
                this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
            }
        }
    }

    appendUserMessage(query) {
        if (!this.chatContainer) return;
        const div = document.createElement("div");
        div.className = "askb-message user";
        div.style.cssText = "align-self:flex-end; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12); border-radius:6px; padding:10px 14px; margin-bottom:10px; max-width:85%; font-size:11.5px; font-family:var(--font-mono); color:#fff;";
        div.innerHTML = `<span class="text-green text-bold">&gt; ASKB:</span> ${this.escapeHtml(query)}`;
        this.chatContainer.appendChild(div);
        this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
    }

    appendLoadingIndicator() {
        const id = `askb-loading-${Date.now()}`;
        if (!this.chatContainer) return id;
        const div = document.createElement("div");
        div.id = id;
        div.className = "askb-message assistant loading";
        div.style.cssText = "background:rgba(255,170,0,0.03); border:1px solid var(--border-subtle); border-radius:6px; padding:12px; margin-bottom:10px; font-size:11px; color:var(--text-muted);";
        div.innerHTML = `
            <div style="display:flex; align-items:center; gap:8px;">
                <span class="live-dot"></span>
                <span class="text-amber font-display" style="font-weight:700;">Synthesizing multi-factor intelligence, parsing SEC XBRL &amp; compiling BQL...</span>
            </div>
        `;
        this.chatContainer.appendChild(div);
        this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
        return id;
    }

    appendAssistantMessage(data) {
        if (!this.chatContainer) return;

        const stepsHtml = (data.analysisSteps || []).map(s => `
            <div style="background:rgba(0,0,0,0.25); border-left:2px solid var(--accent-cyan); padding:6px 10px; margin-bottom:6px; border-radius:2px;">
                <div style="font-size:10px; font-weight:700; color:var(--accent-cyan); margin-bottom:2px;">
                    STEP ${s.step}: ${s.title}
                </div>
                <div style="font-size:10.5px; line-height:1.4; color:var(--text-secondary);">
                    ${s.detail}
                </div>
            </div>
        `).join("");

        const bulletsHtml = (data.bulletTakeaways || []).map(b => `
            <li style="margin-bottom:5px; font-size:11px; line-height:1.45; color:var(--text-primary);">
                ${b}
            </li>
        `).join("");

        const commandsHtml = (data.suggestedCommands || []).map(c => `
            <button class="chip-btn" style="border-color:var(--accent-amber); color:var(--accent-amber); font-weight:700; font-size:10px;"
                    onclick="window.terminalApp.commandBar.executeCommand('${c.cmd}'); window.terminalApp.askbController.closeAssistant();"
                    title="${c.desc}">
                ${c.cmd}
            </button>
        `).join(" ");

        const div = document.createElement("div");
        div.className = "askb-message assistant";
        div.style.cssText = "background:rgba(255,255,255,0.02); border:1px solid var(--border-subtle); border-radius:6px; padding:14px; margin-bottom:14px; display:flex; flex-direction:column; gap:10px;";
        
        div.innerHTML = `
            <!-- Header -->
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:6px;">
                <div style="display:flex; align-items:center; gap:6px;">
                    <span class="live-dot"></span>
                    <span class="text-amber text-bold font-display" style="font-size:12px;">ASKB INTELLIGENCE SYNTHESIS</span>
                    <span class="status-pill live" style="font-size:8.5px;">${data.intent || 'MULTI-FACTOR'}</span>
                </div>
                <span class="text-dim" style="font-size:9.5px;">${new Date().toLocaleTimeString()}</span>
            </div>

            <!-- Executive Summary -->
            <div style="font-size:11.5px; font-weight:600; line-height:1.45; color:var(--text-primary);">
                ${data.executiveSummary}
            </div>

            <!-- Multi-Step Analysis Accordion/Box -->
            <div style="margin-top:2px;">
                <div class="text-dim text-bold" style="font-size:9.5px; margin-bottom:4px; letter-spacing:0.5px;">
                    MULTI-STEP REASONING BREAKDOWN:
                </div>
                ${stepsHtml}
            </div>

            <!-- Bullet Takeaways -->
            <div style="background:rgba(255,170,0,0.04); border-left:3px solid var(--accent-amber); padding:8px 12px; border-radius:2px;">
                <div class="text-amber text-bold font-display" style="font-size:10.5px; margin-bottom:4px;">
                    ⚡ KEY ACTIONABLE TAKEAWAYS:
                </div>
                <ul style="padding-left:16px; margin:0; list-style-type:square; color:var(--accent-amber);">
                    ${bulletsHtml}
                </ul>
            </div>

            <!-- Synthetic BQL Block -->
            ${data.bqlQuery ? `
                <div style="background:#090d13; border:1px solid rgba(0,255,102,0.25); border-radius:4px; padding:8px 10px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                        <span class="text-green text-bold" style="font-size:9.5px; letter-spacing:0.5px;">
                            SYNTHETIC BLOOMBERG QUERY LANGUAGE (BQL):
                        </span>
                        <button class="chip-btn" style="font-size:9px; padding:1px 6px;"
                                onclick="navigator.clipboard.writeText('${data.bqlQuery.replace(/'/g, "\\'")}'); this.textContent='✓ COPIED';">
                            COPY BQL
                        </button>
                    </div>
                    <pre style="margin:0; font-family:var(--font-mono); font-size:10.5px; color:#4ade80; overflow-x:auto; white-space:pre-wrap; word-break:break-all;"><code>${data.bqlQuery}</code></pre>
                    ${data.bqlDescription ? `<div class="text-dim" style="font-size:9.5px; margin-top:4px;">${data.bqlDescription}</div>` : ''}
                </div>
            ` : ''}

            <!-- Suggested Commands Bar -->
            <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border-subtle); padding-top:8px; flex-wrap:wrap; gap:6px;">
                <span class="text-dim" style="font-size:9.5px; font-weight:700;">SUGGESTED COMMANDS:</span>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    ${commandsHtml}
                </div>
            </div>
        `;

        this.chatContainer.appendChild(div);
        this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
    }

    appendErrorMessage(msg) {
        if (!this.chatContainer) return;
        const div = document.createElement("div");
        div.style.cssText = "background:rgba(244,63,94,0.1); border:1px solid var(--accent-red); border-radius:4px; padding:10px; font-size:11px; color:var(--accent-red); margin-bottom:10px;";
        div.textContent = msg;
        this.chatContainer.appendChild(div);
    }

    escapeHtml(str) {
        return (str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
}

window.ASKBController = ASKBController;

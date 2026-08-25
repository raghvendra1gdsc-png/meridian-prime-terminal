/* ==========================================================
   Meridian Prime Terminal - Live Financial & Market News Wire
   Powered by Bloomberg / Finnhub / Reuters Institutional Wire (TOP / N)
   Features real-time sentiment pills, ticker tags, and AI 3-bullet reader modal
   ========================================================== */

"use strict";

class NewsWireController {
    constructor() {
        this.drawer = document.getElementById("newsWireDrawer");
        this.container = document.getElementById("newsWireContent");
        this.readerModal = document.getElementById("newsReaderModal");
        this.activeCategory = "general";
        this.currentSymbol = "AAPL";
        this.cachedMarketNews = [];
        this.cachedCompanyNews = [];
        this.activeStory = null;

        this.init();
    }

    init() {
        // Bind category filter buttons
        document.querySelectorAll(".news-cat-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll(".news-cat-btn").forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                this.loadMarketNews(btn.dataset.category || "general");
            });
        });
    }

    async openNewsDrawer(category = "general") {
        if (!this.drawer) return;
        this.drawer.style.display = "flex";
        await this.loadMarketNews(category);
    }

    closeNewsDrawer() {
        if (this.drawer) this.drawer.style.display = "none";
    }

    async loadMarketNews(category = "general") {
        this.activeCategory = category;
        if (this.container) {
            this.container.innerHTML = `
                <div style="display:flex; height:120px; align-items:center; justify-content:center; color:var(--text-muted); font-size:11px;">
                    <span class="live-dot" style="margin-right:8px;"></span> Ingesting real-time ${category.toUpperCase()} Bloomberg Wire headlines &amp; sentiment analysis...
                </div>
            `;
        }

        try {
            const res = await window.apiClient.getMarketNews(category);
            this.cachedMarketNews = res.news || [];
            this.renderDrawerNews(this.cachedMarketNews, res.source);
        } catch (e) {
            console.error("Failed to load market news:", e);
            if (this.container) {
                this.container.innerHTML = `<div style="color:var(--text-muted); padding:20px; text-align:center;">Unable to load news stream. Check API connectivity.</div>`;
            }
        }
    }

    renderDrawerNews(newsItems, sourceTitle) {
        if (!this.container) return;

        if (!newsItems || newsItems.length === 0) {
            this.container.innerHTML = `<div style="color:var(--text-muted); padding:20px; text-align:center;">No recent news stories found for this category.</div>`;
            return;
        }

        const formatUtc = (ts) => {
            if (!ts) return "--:-- UTC";
            const d = new Date(ts * 1000);
            return `${d.getUTCHours().toString().padStart(2, '0')}:${d.getUTCMinutes().toString().padStart(2, '0')} UTC`;
        };

        this.container.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:8px;">
                ${newsItems.map((item, idx) => {
                    const sentimentClass = item.sentiment === "BULLISH" ? "status-pill live" :
                                          (item.sentiment === "BEARISH" ? "status-pill danger" : "status-pill");
                    const sentimentColor = item.sentiment === "BULLISH" ? "var(--accent-green)" :
                                          (item.sentiment === "BEARISH" ? "var(--accent-red)" : "var(--text-muted)");
                    const tickersHtml = (item.tickers || []).map(t => `<span class="ticker-badge" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12); padding:1px 5px; border-radius:3px; font-size:9.5px; font-weight:700; color:var(--accent-amber); cursor:pointer;" onclick="event.stopPropagation(); window.terminalApp.setSymbol('${t}');">$${t}</span>`).join(" ");

                    return `
                        <div class="news-wire-card" style="background:rgba(255,255,255,0.02); border:1px solid var(--border-subtle); border-radius:4px; padding:10px 12px; transition:all 0.15s ease; cursor:pointer;"
                             onmouseover="this.style.borderColor='var(--accent-amber)'; this.style.background='rgba(255,170,0,0.03)';"
                             onmouseout="this.style.borderColor='var(--border-subtle)'; this.style.background='rgba(255,255,255,0.02)';"
                             onclick="window.terminalApp.newsWireController.openArticleReader(${idx})">
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
                                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                    <span class="status-pill amber" style="font-size:9px; font-weight:800;">${item.source || 'BLOOMBERG'}</span>
                                    <span class="${sentimentClass}" style="font-size:9px; font-weight:800; border-color:${sentimentColor}; color:${sentimentColor};">
                                        ${item.sentiment || 'NEUTRAL'}
                                    </span>
                                    ${tickersHtml}
                                </div>
                                <div style="display:flex; align-items:center; gap:6px; font-size:10px;">
                                    <span class="text-dim">${formatUtc(item.datetime)}</span>
                                    <span class="text-green" style="font-weight:600;">${item.timeAgo || 'Recent'}</span>
                                </div>
                            </div>
                            <div class="text-bold font-display" style="font-size:12px; color:var(--text-primary); margin-bottom:4px; line-height:1.4;">
                                ${item.headline}
                            </div>
                            ${item.summary ? `<div class="text-muted" style="font-size:10.5px; line-height:1.4; max-height:34px; overflow:hidden; text-overflow:ellipsis;">${item.summary}</div>` : ''}
                            
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px; font-size:9.5px; color:var(--text-dim); border-top:1px dashed rgba(255,255,255,0.05); padding-top:4px;">
                                <span>⚡ Click to open AI 3-Bullet Takeaway Reader</span>
                                <span class="text-amber" style="text-decoration:underline;">Read Full Brief ↗</span>
                            </div>
                        </div>
                    `;
                }).join("")}
            </div>
        `;
    }

    openArticleReader(storyIndex) {
        const item = this.cachedMarketNews[storyIndex] || this.cachedCompanyNews[storyIndex];
        if (!item) return;

        this.activeStory = item;
        const aiSummary = item.aiSummary || window.apiClient.getArticleSummary(item.headline, item.summary);
        
        let modal = document.getElementById("newsReaderModal");
        if (!modal) {
            modal = document.createElement("div");
            modal.id = "newsReaderModal";
            modal.style.cssText = "display:none; position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(0,0,0,0.88); backdrop-filter:blur(14px); z-index:10005; align-items:center; justify-content:center;";
            document.body.appendChild(modal);
            this.readerModal = modal;
        }

        const sentimentColor = item.sentiment === "BULLISH" ? "var(--accent-green)" :
                              (item.sentiment === "BEARISH" ? "var(--accent-red)" : "var(--text-muted)");

        const bulletsHtml = (aiSummary.takeaways || [
            `Executive Takeaway: ${item.headline}`,
            "Market & Price Impact: Evaluated against real-time equity multiple shifts.",
            "Forward Catalyst & Risk: Track subsequent corporate disclosures and SEC filings."
        ]).map(b => `
            <li style="margin-bottom:8px; line-height:1.5;">
                <span class="text-primary font-mono" style="font-size:11px;">${b}</span>
            </li>
        `).join("");

        const tickersHtml = (item.tickers || []).map(t => `<button class="chip-btn" onclick="window.terminalApp.setSymbol('${t}'); window.terminalApp.newsWireController.closeArticleReader();" style="font-weight:700; color:var(--accent-amber);">$${t}</button>`).join(" ");

        modal.innerHTML = `
            <div style="background:var(--bg-surface); border:1px solid var(--accent-amber); box-shadow:0 16px 48px rgba(0,0,0,0.95), 0 0 20px rgba(255,170,0,0.15); width:92%; max-width:680px; border-radius:8px; padding:20px; display:flex; flex-direction:column; gap:12px; max-height:85vh; overflow-y:auto;">
                <!-- Header -->
                <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:1px solid var(--border-subtle); padding-bottom:10px;">
                    <div>
                        <div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
                            <span class="status-pill amber" style="font-size:9px; font-weight:800;">${item.source || 'BLOOMBERG'}</span>
                            <span class="status-pill" style="font-size:9px; font-weight:800; border-color:${sentimentColor}; color:${sentimentColor};">
                                ${item.sentiment || 'NEUTRAL'}
                            </span>
                            <span class="text-dim" style="font-size:9.5px;">${item.timeAgo || 'Recent'}</span>
                        </div>
                        <div class="font-display text-bold text-amber" style="font-size:14px; line-height:1.35;">
                            ${item.headline}
                        </div>
                    </div>
                    <button onclick="window.terminalApp.newsWireController.closeArticleReader()" style="background:transparent; border:none; color:var(--text-muted); font-size:22px; cursor:pointer; padding:0 4px;">&times;</button>
                </div>

                <!-- AI Takeaways Box -->
                <div style="background:rgba(255,170,0,0.05); border:1px solid rgba(255,170,0,0.25); border-left:3px solid var(--accent-amber); border-radius:4px; padding:12px 14px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                        <span class="text-amber text-bold font-display" style="font-size:11px; letter-spacing:0.5px;">
                            ⚡ AI 3-BULLET EXECUTIVE SYNTHESIS
                        </span>
                        <span class="status-pill live" style="font-size:8.5px;">${aiSummary.impactAssessment || 'MARKET CATALYST'}</span>
                    </div>
                    <ul style="padding-left:18px; margin:0; list-style-type:square; color:var(--accent-amber);">
                        ${bulletsHtml}
                    </ul>
                </div>

                <!-- Full Summary Text -->
                ${item.summary ? `
                    <div style="background:rgba(255,255,255,0.02); border:1px solid var(--border-subtle); border-radius:4px; padding:10px 12px; font-size:11px; color:var(--text-secondary); line-height:1.5;">
                        <span class="text-dim text-bold">WIRE SYNOPSIS:</span> ${item.summary}
                    </div>
                ` : ''}

                <!-- Affected Securities Ribbon -->
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; border-top:1px solid var(--border-subtle); padding-top:10px;">
                    <div style="display:flex; align-items:center; gap:6px;">
                        <span class="text-dim">Securities:</span>
                        ${tickersHtml || '<span class="text-dim">Macro Market</span>'}
                    </div>
                    <div style="display:flex; gap:8px;">
                        <a href="${item.url}" target="_blank" class="fkey-btn" style="text-decoration:none; padding:4px 12px; color:var(--accent-cyan); border-color:var(--accent-cyan);">
                            Original Source ↗
                        </a>
                        <button onclick="window.terminalApp.newsWireController.closeArticleReader()" class="fkey-btn active" style="padding:4px 14px; cursor:pointer;">
                            Close (ESC)
                        </button>
                    </div>
                </div>
            </div>
        `;

        modal.style.display = "flex";
    }

    closeArticleReader() {
        if (this.readerModal) this.readerModal.style.display = "none";
    }

    async loadCompanyNews(symbol) {
        this.currentSymbol = symbol.toUpperCase();
        try {
            const res = await window.apiClient.getCompanyNews(this.currentSymbol);
            this.cachedCompanyNews = res.news || [];
            return this.cachedCompanyNews;
        } catch (e) {
            console.error("Company news fetch failed:", e);
            return [];
        }
    }
}

window.NewsWireController = NewsWireController;

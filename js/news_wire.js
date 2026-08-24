/* ==========================================================
   Meridian Prime Terminal - Live Financial & Market News Wire
   Powered by Finnhub Institutional News Wire (Reuters/Bloomberg/CNBC)
   ========================================================== */

"use strict";

class NewsWireController {
    constructor() {
        this.drawer = document.getElementById("newsWireDrawer");
        this.container = document.getElementById("newsWireContent");
        this.companyNewsContainer = null;
        this.activeCategory = "general";
        this.currentSymbol = "AAPL";
        this.cachedMarketNews = [];
        this.cachedCompanyNews = [];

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
            this.container.innerHTML = `<div style="display:flex; height:100px; align-items:center; justify-content:center; color:var(--text-muted); font-size:11px;">
                <span class="live-dot" style="margin-right:8px;"></span> Pulling breaking ${category.toUpperCase()} market wire updates...
            </div>`;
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

        this.container.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:8px;">
                ${newsItems.map(item => `
                    <div style="background:rgba(255,255,255,0.02); border:1px solid var(--border-subtle); border-radius:4px; padding:10px 12px; transition:border-color 0.15s ease; cursor:pointer;"
                         onmouseover="this.style.borderColor='var(--accent-amber)'"
                         onmouseout="this.style.borderColor='var(--border-subtle)'"
                         onclick="window.open('${item.url}', '_blank')">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                            <div style="display:flex; align-items:center; gap:6px;">
                                <span class="status-pill amber" style="font-size:9px; font-weight:700;">${item.source || 'WIRE'}</span>
                                <span class="text-dim" style="font-size:9.5px;">${item.category || 'MARKET'}</span>
                            </div>
                            <span class="text-green" style="font-size:10px; font-weight:600;">${item.timeAgo || 'Recent'}</span>
                        </div>
                        <div class="text-bold" style="font-size:11.5px; color:var(--text-primary); margin-bottom:4px; line-height:1.35;">
                            ${item.headline}
                        </div>
                        ${item.summary ? `<div class="text-muted" style="font-size:10px; line-height:1.4; max-height:36px; overflow:hidden; text-overflow:ellipsis;">${item.summary}</div>` : ''}
                    </div>
                `).join("")}
            </div>
        `;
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

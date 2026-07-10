/* ==========================================================
   JPMC PORTFOLIO TRACKER
   News Card Component
========================================================== */

"use strict";

class NewsCard {

    constructor(article) {

        this.article = article;

    }

    /* ======================================================
       CREATE ELEMENT
    ====================================================== */

    render() {

        const card = document.createElement("div");

        card.className = "news-card";

        if (this.article.sentiment) {

            card.classList.add(

                `sentiment-${this.article.sentiment.toLowerCase()}`

            );

        }

        card.appendChild(this.createHeader());

        card.appendChild(this.createTitle());

        card.appendChild(this.createDescription());

        card.appendChild(this.createFooter());

        this.registerEvents(card);

        return card;

    }

    /* ======================================================
       HEADER
    ====================================================== */

    createHeader() {

        const header = document.createElement("div");

        header.className = "news-header";

        const source = document.createElement("span");

        source.className = "news-source";

        source.textContent =

            this.article.source || "Unknown";

        const time = document.createElement("span");

        time.className = "news-time";

        time.textContent = this.formatTime(

            this.article.publishedAt ||

            this.article.receivedAt

        );

        header.append(source);

        header.append(time);

        return header;

    }

    /* ======================================================
       TITLE
    ====================================================== */

    createTitle() {

        const title = document.createElement("div");

        title.className = "news-title";

        title.textContent =

            this.article.title || "";

        return title;

    }

    /* ======================================================
       DESCRIPTION
    ====================================================== */

    createDescription() {

        const desc = document.createElement("div");

        desc.className = "news-description";

        desc.textContent =

            this.article.description || "";

        return desc;

    }

    /* ======================================================
       FOOTER
    ====================================================== */

    createFooter() {

        const footer = document.createElement("div");

        footer.className = "news-footer";

        if (this.article.category) {

            const category =

                document.createElement("span");

            category.className =

                "news-category";

            category.textContent =

                this.article.category;

            footer.append(category);

        }

        if (

            this.article.symbols &&

            this.article.symbols.length

        ) {

            const symbols =

                document.createElement("span");

            symbols.className =

                "news-symbols";

            symbols.textContent =

                this.article.symbols.join(", ");

            footer.append(symbols);

        }

        return footer;

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    registerEvents(card) {

        card.addEventListener(

            "click",

            () => {

                eventBus.emit(

                    "news:selected",

                    this.article

                );

                if (this.article.url) {

                    window.open(

                        this.article.url,

                        "_blank"

                    );

                }

            }

        );

    }

    /* ======================================================
       TIME FORMAT
    ====================================================== */

    formatTime(timestamp) {

        if (!timestamp) {

            return "";

        }

        return new Date(

            timestamp

        ).toLocaleString();

    }

}
window.NewsCard = NewsCard;
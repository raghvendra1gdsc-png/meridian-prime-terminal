/* ==========================================================
   JPMC PORTFOLIO TRACKER
   News Feed
========================================================== */

"use strict";

class NewsFeed {

    constructor(container, manager) {

        this.container = container;

        this.manager = manager;

        this.maxVisible = 100;

        this.autoScroll = true;

        this.initialize();

    }

    /* ======================================================
       INITIALIZE
    ====================================================== */

    initialize() {

        if (!this.container) {

            logger.warn("NewsFeed container not found");

            return;

        }

        eventBus.on(

            "news:new",

            article => {

                this.prependArticle(article);

            }

        );

        eventBus.on(

            "news:updated",

            () => {

                this.render();

            }

        );

        eventBus.on(

            "news:cleared",

            () => {

                this.clear();

            }

        );

        this.render();

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render() {

        this.container.innerHTML = "";

        const articles =

            this.manager

                .latest(this.maxVisible);

        for (const article of articles) {

            this.container.appendChild(

                this.createCard(article)

            );

        }

    }

    /* ======================================================
       CREATE CARD
    ====================================================== */

    createCard(article) {

        const card =

            document.createElement("div");

        card.className =

            "news-card";

        const time =

            article.publishedAt

                ? new Date(

                      article.publishedAt

                  ).toLocaleString()

                : "";

        card.innerHTML = `

            <div class="news-header">

                <span class="news-source">

                    ${article.source || "News"}

                </span>

                <span class="news-time">

                    ${time}

                </span>

            </div>

            <div class="news-title">

                ${article.title || ""}

            </div>

            <div class="news-description">

                ${article.description || ""}

            </div>

        `;

        card.onclick = () => {

            if (article.url) {

                window.open(

                    article.url,

                    "_blank"

                );

            }

            eventBus.emit(

                "news:selected",

                article

            );

        };

        return card;

    }

    /* ======================================================
       PREPEND ARTICLE
    ====================================================== */

    prependArticle(article) {

        if (!this.container) {

            return;

        }

        const card =

            this.createCard(article);

        this.container.prepend(card);

        while (

            this.container.children.length >

            this.maxVisible

        ) {

            this.container.removeChild(

                this.container.lastChild

            );

        }

    }

    /* ======================================================
       REFRESH
    ====================================================== */

    refresh() {

        this.render();

    }

    /* ======================================================
       CLEAR
    ====================================================== */

    clear() {

        if (this.container) {

            this.container.innerHTML = "";

        }

    }

}
window.NewsFeed = NewsFeed;
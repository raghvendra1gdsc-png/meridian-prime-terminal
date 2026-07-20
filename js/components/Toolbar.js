"use strict";

class Toolbar {

    constructor(options = {}) {

        this.items = [];

        this.element = null;

        this.leftContainer = null;

        this.rightContainer = null;

        this.className =
            options.className ?? "";

    }

    render() {

        if (this.element) {

            return this.element;

        }

        this.element =
            document.createElement("div");

        this.element.className =
            `toolbar ${this.className}`;

        this.leftContainer =
            document.createElement("div");

        this.leftContainer.className =
            "toolbar-left";

        this.rightContainer =
            document.createElement("div");

        this.rightContainer.className =
            "toolbar-right";

        this.element.appendChild(
            this.leftContainer
        );

        this.element.appendChild(
            this.rightContainer
        );

        return this.element;

    }

    addButton(options = {}) {

        const button =
            document.createElement("button");

        button.className =
            "toolbar-button";

        button.textContent =
            options.label ?? "Button";

        button.title =
            options.tooltip ?? "";

        if (options.icon) {

            button.innerHTML =
                `${options.icon} ${options.label ?? ""}`;
        }

        if (typeof options.onClick === "function") {

            button.addEventListener(
                "click",
                options.onClick
            );

        }

        (options.align === "right"
            ? this.rightContainer
            : this.leftContainer
        ).appendChild(button);

        this.items.push(button);

        return button;

    }

    addToggle(options = {}) {

        let active =
            options.active ?? false;

        const button =
            this.addButton({

                ...options,

                onClick: () => {

                    active = !active;

                    button.classList.toggle(
                        "active",
                        active
                    );

                    options.onToggle?.(active);

                }

            });

        button.classList.toggle(
            "active",
            active
        );

        return button;

    }

    addDropdown(options = {}) {

        const select =
            document.createElement("select");

        select.className =
            "toolbar-select";

        (options.items ?? []).forEach(item => {

            const option =
                document.createElement("option");

            if (typeof item === "object") {

                option.value = item.value;

                option.textContent = item.label;

            } else {

                option.value = item;

                option.textContent = item;

            }

            select.appendChild(option);

        });

        if (options.value !== undefined) {

            select.value = options.value;

        }

        select.addEventListener(

            "change",

            event => {

                options.onChange?.(

                    event.target.value

                );

            }

        );

        (options.align === "right"
            ? this.rightContainer
            : this.leftContainer
        ).appendChild(select);

        this.items.push(select);

        return select;

    }

    addSearch(options = {}) {

        const input =
            document.createElement("input");

        input.type = "search";

        input.className =
            "toolbar-search";

        input.placeholder =
            options.placeholder ??
            "Search...";

        input.addEventListener(

            "input",

            event => {

                options.onSearch?.(

                    event.target.value

                );

            }

        );

        this.rightContainer.appendChild(
            input
        );

        this.items.push(input);

        return input;

    }

    addSeparator() {

        const separator =
            document.createElement("div");

        separator.className =
            "toolbar-separator";

        this.leftContainer.appendChild(
            separator
        );

        return separator;

    }

    add(node, align = "left") {

        if (!(node instanceof Node)) {

            return;

        }

        (align === "right"
            ? this.rightContainer
            : this.leftContainer
        ).appendChild(node);

    }

    enable() {

        this.items.forEach(item => {

            item.disabled = false;

        });

    }

    disable() {

        this.items.forEach(item => {

            item.disabled = true;

        });

    }

    clear() {

        this.items = [];

        this.leftContainer.innerHTML = "";

        this.rightContainer.innerHTML = "";

    }

    destroy() {

        this.element?.remove();

        this.element = null;

        this.items = [];

    }

}

window.Toolbar = Toolbar;
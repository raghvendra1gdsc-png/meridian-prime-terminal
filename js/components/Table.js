/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Data Table Component

   Features
   - Dynamic columns
   - Sorting
   - Row selection
   - Filtering
   - Refresh
========================================================== */

"use strict";

class Table {

    constructor(options = {}) {

        this.columns =
            options.columns ?? [];

        this.data =
            options.data ?? [];

        this.sortColumn = null;

        this.sortDirection = "asc";

        this.selectedRow = null;

        this.element = null;

        this.table = null;

        this.thead = null;

        this.tbody = null;

        this.onRowClick =
            options.onRowClick ?? null;

    }

    /* ======================================================
       RENDER
    ====================================================== */

    render() {

        if (this.element) {

            return this.element;

        }

        this.element =
            document.createElement("div");

        this.element.className =
            "table-container";

        this.table =
            document.createElement("table");

        this.table.className =
            "terminal-table";

        this.thead =
            document.createElement("thead");

        this.tbody =
            document.createElement("tbody");

        this.table.appendChild(this.thead);

        this.table.appendChild(this.tbody);

        this.element.appendChild(this.table);

        this.renderHeader();

        this.renderRows();

        return this.element;

    }

    /* ======================================================
       HEADER
    ====================================================== */

    renderHeader() {

        this.thead.innerHTML = "";

        const row =
            document.createElement("tr");

        this.columns.forEach(column => {

            const th =
                document.createElement("th");

            th.textContent =
                column.label;

            th.style.cursor =
                "pointer";

            th.addEventListener(

                "click",

                () => this.sort(column.key)

            );

            row.appendChild(th);

        });

        this.thead.appendChild(row);

    }

    /* ======================================================
       ROWS
    ====================================================== */

    renderRows() {

        this.tbody.innerHTML = "";

        this.data.forEach((item, index) => {

            const row =
                document.createElement("tr");

            row.dataset.index = index;

            row.addEventListener(

                "click",

                () => this.selectRow(index)

            );

            this.columns.forEach(column => {

                const td =
                    document.createElement("td");

                let value =
                    item[column.key];

                if (

                    typeof column.format ===

                    "function"

                ) {

                    value =
                        column.format(value, item);

                }

                td.textContent =
                    value ?? "";

                row.appendChild(td);

            });

            this.tbody.appendChild(row);

        });

    }

    /* ======================================================
       DATA
    ====================================================== */

    setData(data = []) {

        this.data = [...data];

        this.renderRows();

    }

    addRow(row) {

        this.data.push(row);

        this.renderRows();

    }

    removeRow(index) {

        if (

            index < 0 ||

            index >= this.data.length

        ) {

            return;

        }

        this.data.splice(index, 1);

        this.renderRows();

    }

    clear() {

        this.data = [];

        this.renderRows();

    }

    /* ======================================================
       SORT
    ====================================================== */

    sort(column) {

        if (

            this.sortColumn === column

        ) {

            this.sortDirection =

                this.sortDirection === "asc"

                    ? "desc"

                    : "asc";

        }

        else {

            this.sortColumn = column;

            this.sortDirection = "asc";

        }

        const direction =

            this.sortDirection === "asc"

                ? 1

                : -1;

        this.data.sort((a, b) => {

            if (a[column] < b[column]) {

                return -1 * direction;

            }

            if (a[column] > b[column]) {

                return 1 * direction;

            }

            return 0;

        });

        this.renderRows();

    }

    /* ======================================================
       FILTER
    ====================================================== */

    filter(predicate) {

        this.renderRows();

        Array.from(this.tbody.rows)

            .forEach((row, index) => {

                row.style.display =

                    predicate(this.data[index])

                        ? ""

                        : "none";

            });

    }

    /* ======================================================
       SELECTION
    ====================================================== */

    selectRow(index) {

        this.selectedRow = index;

        Array.from(this.tbody.rows)

            .forEach(row =>

                row.classList.remove(

                    "selected"

                )

            );

        const row =

            this.tbody.rows[index];

        if (row) {

            row.classList.add(

                "selected"

            );

        }

        if (

            typeof this.onRowClick ===

            "function"

        ) {

            this.onRowClick(

                this.data[index],

                index

            );

        }

    }

    getSelected() {

        if (

            this.selectedRow === null

        ) {

            return null;

        }

        return this.data[

            this.selectedRow

        ];

    }

    /* ======================================================
       UTILITIES
    ====================================================== */

    refresh() {

        this.renderRows();

    }

    destroy() {

        this.element?.remove();

        this.element = null;

    }

}

window.Table = Table;
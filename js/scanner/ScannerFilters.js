/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Scanner Filters
========================================================== */

"use strict";

class ScannerFilters {

    constructor() {

        this.filters = [];

    }

    /* ======================================================
       FILTER MANAGEMENT
    ====================================================== */

    add(filter) {

        this.filters.push(filter);

    }

    remove(index) {

        if (

            index < 0 ||

            index >= this.filters.length

        ) {

            return false;

        }

        this.filters.splice(index, 1);

        return true;

    }

    clear() {

        this.filters = [];

    }

    getAll() {

        return [...this.filters];

    }

    count() {

        return this.filters.length;

    }

    /* ======================================================
       APPLY FILTERS
    ====================================================== */

    apply(results = []) {

        return results.filter(result => {

            for (

                const filter of this.filters

            ) {

                if (

                    !this.evaluate(

                        filter,

                        result

                    )

                ) {

                    return false;

                }

            }

            return true;

        });

    }

    /* ======================================================
       FILTER EVALUATION
    ====================================================== */

    evaluate(filter, result) {

        const value = result[filter.field];

        switch (filter.operator) {

            case ">":

                return value > filter.value;

            case ">=":

                return value >= filter.value;

            case "<":

                return value < filter.value;

            case "<=":

                return value <= filter.value;

            case "==":

                return value == filter.value;

            case "===":

                return value === filter.value;

            case "!=":

                return value != filter.value;

            case "!==":

                return value !== filter.value;

            case "between":

                return (

                    value >= filter.value[0] &&

                    value <= filter.value[1]

                );

            case "contains":

                return String(value)

                    .toLowerCase()

                    .includes(

                        String(filter.value)

                        .toLowerCase()

                    );

            case "startsWith":

                return String(value)

                    .startsWith(

                        filter.value

                    );

            case "endsWith":

                return String(value)

                    .endsWith(

                        filter.value

                    );

            case "in":

                return (

                    Array.isArray(

                        filter.value

                    ) &&

                    filter.value.includes(

                        value

                    )

                );

            default:

                return true;

        }

    }

    /* ======================================================
       SORT RESULTS
    ====================================================== */

    sort(

        results,

        field,

        ascending = true

    ) {

        return [...results].sort(

            (a, b) => {

                if (

                    ascending

                ) {

                    return (

                        a[field] -

                        b[field]

                    );

                }

                return (

                    b[field] -

                    a[field]

                );

            }

        );

    }

    /* ======================================================
       LIMIT
    ====================================================== */

    limit(

        results,

        count

    ) {

        return results.slice(

            0,

            count

        );

    }

}

window.ScannerFilters = ScannerFilters;
/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Base Indicator Class
========================================================== */

"use strict";


class Indicator {


    constructor(options = {}) {


        if (

            new.target === Indicator

        ) {

            throw new Error(

                "Indicator is an abstract class."

            );

        }


        this.name =

            options.name ??

            this.constructor.name;


        this.version =

            options.version ??

            "1.0.0";


        this.enabled =

            options.enabled ?? true;


        this.parameters =

            options.parameters ?? {};


        this.createdAt =

            Date.now();


    }



    /* ======================================================
       MAIN CALCULATION
    ====================================================== */


    calculate(data) {


        throw new Error(

            `${this.name}.calculate() must be implemented.`

        );


    }



    /* ======================================================
       STREAMING UPDATE
    ====================================================== */


    update(value) {


        throw new Error(

            `${this.name}.update() must be implemented.`

        );


    }



    /* ======================================================
       RESET STATE
    ====================================================== */


    reset() {


        this.state = {};


    }



    /* ======================================================
       ENABLE / DISABLE
    ====================================================== */


    enable() {


        this.enabled = true;


    }



    disable() {


        this.enabled = false;


    }



    isEnabled() {


        return this.enabled;


    }



    /* ======================================================
       PARAMETERS
    ====================================================== */


    setParameter(

        key,

        value

    ) {


        this.parameters[key] = value;


    }



    getParameter(key) {


        return this.parameters[key];


    }



    setParameters(parameters = {}) {


        this.parameters = {

            ...this.parameters,

            ...parameters

        };


    }



    getParameters() {


        return {

            ...this.parameters

        };


    }



    /* ======================================================
       METADATA
    ====================================================== */


    getName() {


        return this.name;


    }



    getMetadata() {


        return {


            name:

                this.name,


            version:

                this.version,


            enabled:

                this.enabled,


            parameters:

                this.getParameters(),


            createdAt:

                this.createdAt


        };


    }



    /* ======================================================
       VALIDATION
    ====================================================== */


    validateData(data) {


        if (

            !Array.isArray(data)

        ) {


            throw new TypeError(

                "Indicator input must be an array."

            );


        }



        if (

            data.length === 0

        ) {


            throw new Error(

                "Indicator data cannot be empty."

            );


        }


        return true;


    }



    /* ======================================================
       CLONE
    ====================================================== */


    clone() {


        return new this.constructor(

            {

                parameters:

                    {

                        ...this.parameters

                    }

            }

        );


    }



    /* ======================================================
       SERIALIZATION
    ====================================================== */


    serialize() {


        return {


            name:

                this.name,


            version:

                this.version,


            parameters:

                this.parameters,


            enabled:

                this.enabled


        };


    }



    deserialize(config = {}) {


        if (

            config.parameters

        ) {


            this.parameters =

                {

                    ...config.parameters

                };


        }



        if (

            typeof config.enabled === "boolean"

        ) {


            this.enabled =

                config.enabled;


        }


    }


}


window.Indicator = Indicator;
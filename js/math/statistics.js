/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Statistics Library
========================================================== */

"use strict";

const Statistics = {

    mean(values){

        if(!values || values.length===0) return 0;

        return values.reduce(

            (a,b)=>a+b,

            0

        )/values.length;

    },

    variance(values){

        if(!values || values.length<2) return 0;

        const mean=this.mean(values);

        return values.reduce(

            (sum,value)=>

                sum+

                Math.pow(value-mean,2),

            0

        )/(values.length-1);

    },

    standardDeviation(values){

        return Math.sqrt(

            this.variance(values)

        );

    },

    covariance(x,y){

        if(

            !x||

            !y||

            x.length!==y.length||

            x.length<2

        ){

            return 0;

        }

        const meanX=this.mean(x);

        const meanY=this.mean(y);

        let total=0;

        for(let i=0;i<x.length;i++){

            total+=

                (x[i]-meanX)*

                (y[i]-meanY);

        }

        return total/(x.length-1);

    },

    correlation(x,y){

        const covariance=

            this.covariance(x,y);

        const stdX=

            this.standardDeviation(x);

        const stdY=

            this.standardDeviation(y);

        if(stdX===0||stdY===0){

            return 0;

        }

        return covariance/(stdX*stdY);

    },

    percentile(values,p){

        if(values.length===0) return 0;

        const sorted=[...values]

            .sort((a,b)=>a-b);

        const index=

            Math.floor(

                p*sorted.length

            );

        return sorted[index];

    }

};

window.Statistics=Statistics;
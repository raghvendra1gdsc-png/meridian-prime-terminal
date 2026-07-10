/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Position Manager

   Handles:
   - Position lifecycle
   - Quantity management
   - Average price
   - P&L calculation
========================================================== */

"use strict";


class PositionManager {


    constructor() {


        this.positions = new Map();


    }



    /* ======================================================
       UPDATE POSITION
    ====================================================== */


    update(trade) {


        if (!trade.symbol) {


            throw new Error(

                "Symbol required."

            );


        }



        let position =

            this.positions.get(

                trade.symbol

            );



        if (!position) {


            position = {


                symbol:

                    trade.symbol,


                quantity:

                    0,


                averagePrice:

                    0,


                realizedPnL:

                    0,


                updatedAt:

                    Date.now()



            };


        }



        if (

            trade.side === "BUY"

        ) {


            this.addBuy(

                position,

                trade

            );


        }

        else if (

            trade.side === "SELL"

        ) {


            this.addSell(

                position,

                trade

            );


        }



        position.updatedAt =

            Date.now();



        this.positions.set(

            trade.symbol,

            position

        );



        return position;


    }



    /* ======================================================
       BUY LOGIC
    ====================================================== */


    addBuy(

        position,

        trade

    ) {


        const totalCost =

            (

                position.quantity *

                position.averagePrice

            )

            +

            (

                trade.quantity *

                trade.price

            );



        position.quantity +=

            trade.quantity;



        position.averagePrice =

            totalCost /

            position.quantity;


    }



    /* ======================================================
       SELL LOGIC
    ====================================================== */


    addSell(

        position,

        trade

    ) {


        const sellQuantity =

            Math.min(

                trade.quantity,

                position.quantity

            );



        const profit =

            (

                trade.price -

                position.averagePrice

            )

            *

            sellQuantity;



        position.realizedPnL +=

            profit;



        position.quantity -=

            sellQuantity;



        if (

            position.quantity === 0

        ) {


            position.averagePrice = 0;


        }


    }



    /* ======================================================
       GET POSITION
    ====================================================== */


    get(symbol) {


        return (

            this.positions.get(

                symbol

            )

            ??

            null

        );


    }



    /* ======================================================
       ALL POSITIONS
    ====================================================== */


    getAll() {


        return Array.from(

            this.positions.values()

        );


    }



    /* ======================================================
       UNREALIZED PNL
    ====================================================== */


    unrealizedPnL(

        symbol,

        currentPrice

    ) {


        const position =

            this.get(

                symbol

            );



        if (!position) {


            return 0;


        }



        return (

            currentPrice -

            position.averagePrice

        )

        *

        position.quantity;


    }



    /* ======================================================
       EXPOSURE
    ====================================================== */


    exposure() {


        let value = 0;



        for (

            const position

            of this.positions.values()

        ) {


            value +=

                position.quantity *

                position.averagePrice;


        }



        return value;


    }



    /* ======================================================
       REMOVE EMPTY POSITIONS
    ====================================================== */


    cleanup() {


        for (

            const [

                symbol,

                position

            ]

            of this.positions

        ) {


            if (

                position.quantity === 0

            ) {


                this.positions.delete(

                    symbol

                );


            }


        }


    }



    /* ======================================================
       CLEAR
    ====================================================== */


    clear() {


        this.positions.clear();


    }


}


window.PositionManager = PositionManager;
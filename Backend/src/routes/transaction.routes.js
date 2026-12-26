const { Router } = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const transactionController = require("../controllers/transaction.controller");

const transactionRoutes = Router();

/*
    -POST /api/transactions
    -create a new transaction
*/

transactionRoutes.post("/",authMiddleware.authMiddleware,transactionController.createTransasction);

//POST /api/transaction/system/initial-funds
//create initial funds transaction for system users

transactionRoutes.post("/system/initial-funds",authMiddleware.authSystemUserMiddleware,transactionController.createInitialFundsTransasction);

module.exports = transactionRoutes;
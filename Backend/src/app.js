const express = require("express");
const cookieParser = require("cookie-parser");


const app = express()//create server instance
const cors = require("cors");

app.use(
  cors({
    origin: [
      "http://127.0.0.1:3001",
      "http://localhost:3001",
      "http://127.0.0.1:5500",
      "http://localhost:5500",
      "http://localhost:3000",
      "https://bankledger-h5e3alqro-sneh-hirpara.vercel.app"
    ],
    credentials: true,
  })
);

//express server does not read req.body data there fore we use express.json
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

//Routes required
const authRouter = require("./routes/auth.routes");
const accountRouter = require("./routes/account.routes");
const transactionRoutes = require("./routes/transaction.routes");

//use Routes
app.use("/api/auth",authRouter);
app.use("/api/accounts",accountRouter);
app.use("/api/transactions",transactionRoutes);

module.exports = app;
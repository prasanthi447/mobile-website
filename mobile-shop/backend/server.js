
const express = require("express");
const cors = require("cors");
const { exec } = require("child_process");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// PRODUCT ROUTES
const productRoutes = require("./routes/productRoutes");
app.use("/api/products", productRoutes);

// HOME ROUTE
app.get("/", (req, res) => {
  res.send("MOBILEHUB Backend Server is Running!");
});

// DATABASE CONNECTION
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    const PORT = process.env.PORT || 8888;

    app.listen(PORT, () => {
      const url = `http://localhost:${PORT}`;

      console.log(`MOBILEHUB Server running at ${url}`);

      exec(`start "" "${url}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB Connection Error:", error.message);
  });

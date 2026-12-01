const express = require("express");
const nosqlRoutes = require("./routes/nosqlRoutes");
const sqlRoutes = require("./routes/sqlRoutes");

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/nosql", nosqlRoutes);
app.use("/sql", sqlRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message });
  }

  if (process.env.NODE_ENV !== "test") {
    console.error(err);
  }

  return res.status(500).json({ message: "Internal server error" });
});

module.exports = app;

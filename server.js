require("dotenv").config();
const app = require("./app");
const connectMongo = require("./config/mongo");
const { initProductsTable } = require("./config/mysql");

const PORT = process.env.PORT || 5000;

async function start() {
  if (process.env.MONGO_URI) {
    await connectMongo(process.env.MONGO_URI);
    console.log("Connected to MongoDB");
  } else {
    console.warn("MONGO_URI not set; skipping MongoDB connection");
  }

  if (process.env.MYSQL_HOST || process.env.MYSQL_DATABASE) {
    await initProductsTable();
    console.log("MySQL products table ready");
  } else {
    console.warn("MySQL env vars not set; skipping MySQL initialization");
  }

  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});

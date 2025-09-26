import dotenv from "dotenv";
dotenv.config(); // MUST come first, before importing db

import express from "express";
import cors from "cors";
import db from "./app/models/index.js"; // now env vars are loaded
import routes from "./routes/route.js";
import errorHandler from "./app/middlewares/errorHandler.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.json({ message: "✅ Server is running!" }));

app.use("/api", routes);
app.use(errorHandler);

const startServer = async () => {
  try {
    await db.sequelize.authenticate();
    console.log("✅ Database connected successfully");

    await db.sequelize.sync({ alter: true });
    console.log("✅ Models synced successfully");

    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log(`🚀 App listening on port ${PORT}`));
  } catch (error) {
    console.error("❌ Unable to connect to the database:", error);
    process.exit(1);
  }
};

startServer();

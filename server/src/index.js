import "dotenv/config";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import authRoutes from "./authRoutes.js";
import { getJwtSecret } from "./auth.js";
import { connectDatabase } from "./config/database.js";
import api from "./routes.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api", api);
app.use("/api", (_req, res) => res.status(404).json({ message: "API endpoint not found." }));

if (process.env.NODE_ENV === "production") {
  const clientBuild = fileURLToPath(new URL("../../client/dist", import.meta.url));
  app.use(express.static(clientBuild));
  app.get("/{*path}", (_req, res) => {
    res.sendFile(path.join(clientBuild, "index.html"));
  });
}

app.use((error, _req, res, _next) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ message: error.message });
  }
  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: "Invalid identifier or value." });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: "That email address is already in use." });
  }
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  return res
    .status(status)
    .json({ message: status >= 500 ? "An unexpected server error occurred." : error.message });
});

const port = Number(process.env.PORT) || 5000;
try {
  getJwtSecret();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

connectDatabase()
  .then(() => app.listen(port, () => console.log(`API listening on http://localhost:${port}`)))
  .catch((error) => {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1);
  });

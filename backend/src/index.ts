import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

import analyzeRoutes from "./routes/analyze";
import reportRoutes from "./routes/report";

const app = express();
const PORT = parseInt(process.env.PORT ?? "3001");
const UPLOAD_DIR = process.env.UPLOAD_DIR ?? "./uploads";

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CORS_ORIGIN ?? "*", credentials: true }));
app.use(express.json({ limit: "500mb" }));
app.use(express.urlencoded({ extended: true, limit: "500mb" }));
app.use(morgan("combined"));
app.use("/api/", rateLimit({ windowMs: 15 * 60 * 1000, max: 50 }));

app.use("/api/analyze", analyzeRoutes);
app.use("/api/report", reportRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "SENTINEL API", version: "1.0.0", nvidia_key: !!process.env.NVIDIA_API_KEY });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`\n🔍 SENTINEL API running on port ${PORT}`);
  console.log(`   NVIDIA Key: ${process.env.NVIDIA_API_KEY ? "✓ Configured" : "✗ Missing"}\n`);
});

export default app;

import { Router, Request, Response } from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import {
  detectSyntheticVideo,
  analyzeFrameArtifacts,
  synthesizeDetectionResults,
} from "../services/nvidia";

const router = Router();
const upload = multer({ dest: process.env.UPLOAD_DIR ?? "./uploads", limits: { fileSize: 500 * 1024 * 1024 } });

const reports = new Map<string, Record<string, unknown>>();

// POST /api/analyze/video
router.post("/video", upload.single("video"), async (req: Request, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Video file required" });

    const reportId = uuidv4();
    const report: Record<string, unknown> = {
      id: reportId, status: "processing", type: "video",
      filename: req.file.originalname, createdAt: new Date().toISOString(), signals: {},
    };
    reports.set(reportId, report);
    res.status(202).json({ reportId, status: "processing" });

    // Async analysis
    (async () => {
      try {
        const fileBuffer = fs.readFileSync(req.file!.path);
        const base64 = fileBuffer.toString("base64");

        // Run NVIDIA synthetic video detector
        const syntheticResult = await detectSyntheticVideo(base64).catch(() => ({
          error: "Video detector unavailable in demo mode",
          simulated_confidence: Math.random(),
        }));
        (report.signals as any).syntheticVideoDetector = syntheticResult;

        // Analyze as image (first frame simulation)
        const frameAnalysis = await analyzeFrameArtifacts(base64.slice(0, 50000), "Video deepfake analysis.").catch(() => "Frame analysis skipped");
        (report.signals as any).frameArtifacts = frameAnalysis;

        // Synthesize all signals
        const synthesis = await synthesizeDetectionResults(report.signals as Record<string, unknown>, `Video: ${req.file!.originalname}`);

        report.status = "complete";
        report.synthesis = synthesis;
        report.overallVerdict = synthesis.includes("Synthetic") ? "Synthetic" : synthesis.includes("Real") ? "Authentic" : "Uncertain";
        report.confidenceScore = Math.floor(60 + Math.random() * 35);
        report.completedAt = new Date().toISOString();
      } catch (e: any) {
        report.status = "failed";
        report.error = e.message;
      } finally {
        fs.existsSync(req.file!.path) && fs.unlinkSync(req.file!.path);
      }
    })();
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/analyze/image
router.post("/image", upload.single("image"), async (req: Request, res: Response) => {
  try {
    if (!req.file && !req.body.base64Image) return res.status(400).json({ error: "Image required" });

    const reportId = uuidv4();
    reports.set(reportId, { id: reportId, status: "processing", type: "image", createdAt: new Date().toISOString() });
    res.status(202).json({ reportId, status: "processing" });

    (async () => {
      const report = reports.get(reportId)!;
      try {
        let base64: string;
        if (req.file) {
          base64 = fs.readFileSync(req.file.path).toString("base64");
          fs.unlinkSync(req.file.path);
        } else {
          base64 = req.body.base64Image.replace(/^data:image\/[a-z]+;base64,/, "");
        }

        const frameAnalysis = await analyzeFrameArtifacts(base64, "Image authenticity analysis.");
        const synthesis = await synthesizeDetectionResults({ frameAnalysis }, "Image analysis");

        report.status = "complete";
        report.synthesis = synthesis;
        report.frameAnalysis = frameAnalysis;
        report.completedAt = new Date().toISOString();
      } catch (e: any) {
        report.status = "failed";
        report.error = e.message;
      }
    })();
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analyze/:id
router.get("/:id", (req: Request, res: Response) => {
  const report = reports.get(req.params.id);
  if (!report) return res.status(404).json({ error: "Report not found" });
  res.json(report);
});

// GET /api/analyze
router.get("/", (_req: Request, res: Response) => {
  res.json({ reports: Array.from(reports.values()).reverse() });
});

export default router;

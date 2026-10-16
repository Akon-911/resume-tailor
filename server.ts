import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { tailorResume } from "./src/server/geminiService.ts";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "5mb" }));

// API route
app.post("/api/tailor", async (req, res) => {
  try {
    const { resumeText, jobDescription, targetTone } = req.body;

    if (!resumeText || !resumeText.trim()) {
      return res.status(400).json({ error: "Please provide your resume text." });
    }

    if (!jobDescription || !jobDescription.trim()) {
      return res.status(400).json({ error: "Please provide a target job description." });
    }

    const result = await tailorResume(resumeText, jobDescription, targetTone);
    return res.json(result);
  } catch (error: any) {
    console.error("Error in /api/tailor:", error);
    return res.status(500).json({
      error: error?.message || "Failed to tailor resume. Please check your API key or try again.",
    });
  }
});

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "Resume Tailor" });
});

// Serve frontend in production
const distPath = path.resolve(__dirname, "dist");
app.use(express.static(distPath));

app.get("*", (_req, res) => {
  res.sendFile(path.resolve(distPath, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Resume Tailor server listening on http://0.0.0.0:${PORT}`);
});

import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { processDocument } from "../utils/documentProcessor.js";
import { addToVectorStore, queryVectorStore, getDocumentList, deleteDocument, clearVectorStore } from "../utils/vectorStore.js";
import { generateAnswer } from "../utils/llm.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const ragRouter = express.Router();

const storage = multer.diskStorage({
  destination: path.join(__dirname, "../uploads"),
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Only PDF, DOCX, and TXT files are allowed"));
  },
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

// Upload file
ragRouter.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file provided" });

    const chunks = await processDocument(req.file.path, req.file.originalname, req.file.mimetype);
    const docId = await addToVectorStore(chunks, req.file.originalname);

    res.json({
      success: true,
      message: `Successfully processed "${req.file.originalname}"`,
      docId,
      chunks: chunks.length,
    });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Add text directly
ragRouter.post("/add-text", async (req, res) => {
  try {
    const { text, name } = req.body;
    if (!text) return res.status(400).json({ error: "No text provided" });

    const { RecursiveCharacterTextSplitter } = await import("@langchain/textsplitters");
    const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 1000, chunkOverlap: 200 });
    const chunks = await splitter.createDocuments([text], [{ source: name || "Direct Text", type: "text" }]);
    const docId = await addToVectorStore(chunks, name || "Direct Text");

    res.json({
      success: true,
      message: `Successfully added text "${name || "Direct Text"}"`,
      docId,
      chunks: chunks.length,
    });
  } catch (err) {
    console.error("Add text error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Query
ragRouter.post("/query", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) return res.status(400).json({ error: "No question provided" });

    const relevantDocs = await queryVectorStore(question);
    if (!relevantDocs.length) {
      return res.json({ answer: "No relevant documents found. Please upload some documents first.", sources: [] });
    }

    const answer = await generateAnswer(question, relevantDocs);

    res.json({
      answer,
      sources: relevantDocs.map((d) => ({
        source: d.metadata.source,
        content: d.pageContent.substring(0, 200) + "...",
      })),
    });
  } catch (err) {
    console.error("Query error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get documents
ragRouter.get("/documents", async (req, res) => {
  try {
    const docs = await getDocumentList();
    res.json({ documents: docs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete document
ragRouter.delete("/documents/:docId", async (req, res) => {
  try {
    await deleteDocument(req.params.docId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Clear all
ragRouter.delete("/clear", async (req, res) => {
  try {
    await clearVectorStore();
    res.json({ success: true, message: "All documents cleared" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

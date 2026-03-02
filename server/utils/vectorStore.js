import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { Document } from "@langchain/core/documents";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STORE_PATH = path.join(__dirname, "../vector_store.json");
const META_PATH = path.join(__dirname, "../documents_meta.json");

let documentsMeta = loadMeta();
let storedVectors = loadVectors();

function loadMeta() {
  try { if (fs.existsSync(META_PATH)) return JSON.parse(fs.readFileSync(META_PATH, "utf-8")); } catch {}
  return [];
}
function saveMeta() { fs.writeFileSync(META_PATH, JSON.stringify(documentsMeta, null, 2)); }
function loadVectors() {
  try { if (fs.existsSync(STORE_PATH)) return JSON.parse(fs.readFileSync(STORE_PATH, "utf-8")); } catch {}
  return [];
}
function saveVectors() { fs.writeFileSync(STORE_PATH, JSON.stringify(storedVectors, null, 2)); }

function getEmbeddings() {
  return new GoogleGenerativeAIEmbeddings({
    apiKey: process.env.GEMINI_API_KEY,
    model: "gemini-embedding-001",
  });
}

function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function addToVectorStore(chunks, sourceName) {
  const embeddings = getEmbeddings();
  const docId = randomUUID();

  chunks.forEach((chunk) => {
    chunk.metadata.docId = docId;
    chunk.metadata.source = sourceName;
  });

  const texts = chunks.map((c) => c.pageContent);
  const vectors = await embeddings.embedDocuments(texts);

  const newEntries = chunks.map((chunk, i) => ({
    pageContent: chunk.pageContent,
    metadata: chunk.metadata,
    embedding: vectors[i],
  }));

  storedVectors.push(...newEntries);
  saveVectors();

  documentsMeta.push({ id: docId, name: sourceName, chunks: chunks.length, addedAt: new Date().toISOString() });
  saveMeta();

  return docId;
}

export async function queryVectorStore(question, k = 5) {
  if (storedVectors.length === 0) return [];

  const embeddings = getEmbeddings();
  const queryVec = await embeddings.embedQuery(question);

  const scored = storedVectors.map((v) => ({
    score: cosineSimilarity(queryVec, v.embedding),
    doc: new Document({ pageContent: v.pageContent, metadata: v.metadata }),
  }));

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, k).map((s) => s.doc);
}

export async function getDocumentList() { return documentsMeta; }

export async function deleteDocument(docId) {
  documentsMeta = documentsMeta.filter((d) => d.id !== docId);
  saveMeta();
  storedVectors = storedVectors.filter((v) => v.metadata?.docId !== docId);
  saveVectors();
}

export async function clearVectorStore() {
  documentsMeta = [];
  storedVectors = [];
  saveMeta();
  saveVectors();
}

# ⚡ RAG Web App — Gemini + LangChain + FAISS

A full-stack **Retrieval-Augmented Generation (RAG)** web application that lets you upload documents and ask questions powered by Google Gemini and FAISS vector search.

## 🧠 Tech Stack

| Layer | Technology |
|-------|------------|
| **Backend** | Express.js (ESM) |
| **Frontend** | React + Vite |
| **LLM** | Google Gemini 1.5 Flash |
| **Embeddings** | Gemini `embedding-001` |
| **Vector DB** | FAISS (via LangChain) |
| **Orchestration** | LangChain.js |
| **File Parsing** | pdf-parse (PDF), mammoth (DOCX) |

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js 18+
- A **Gemini API key** from [Google AI Studio](https://aistudio.google.com)

### 2. Clone & Install
```bash
git clone <repo>
cd rag-app

# Install root devDeps
npm install

# Install server & client deps
npm run install:all
```

### 3. Configure Environment
```bash
cd server
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

### 4. Run Development
```bash
# From root
npm run dev
```
- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:3000

---

## 📁 Project Structure
```
rag-app/
├── server/
│   ├── index.js                  # Express app entry
│   ├── routes/
│   │   └── rag.js               # Upload, query, delete routes
│   ├── utils/
│   │   ├── documentProcessor.js  # PDF/DOCX/TXT → chunks
│   │   ├── vectorStore.js        # FAISS vector store manager
│   │   └── llm.js               # Gemini LLM integration
│   ├── uploads/                  # Temp upload dir (auto-created)
│   ├── faiss_store/             # Persisted FAISS index (auto-created)
│   └── .env                     # Your secrets
│
├── client/
│   ├── src/
│   │   ├── App.jsx              # Full React UI
│   │   └── main.jsx             # Entry point
│   ├── index.html
│   └── vite.config.js
│
└── package.json                 # Root scripts
```

---

## 🔌 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/upload` | Upload PDF/DOCX/TXT file |
| `POST` | `/api/add-text` | Add raw text to knowledge base |
| `POST` | `/api/query` | Ask a question |
| `GET`  | `/api/documents` | List all documents |
| `DELETE` | `/api/documents/:id` | Remove a document |
| `DELETE` | `/api/clear` | Clear entire knowledge base |

---

## 💡 How RAG Works

1. **Ingest**: Documents are parsed → split into ~1000 char chunks
2. **Embed**: Each chunk is embedded via Gemini `embedding-001`
3. **Store**: Embeddings saved in FAISS (persisted on disk)
4. **Query**: Question is embedded → top-5 similar chunks retrieved
5. **Generate**: Gemini 1.5 Flash answers using retrieved context

---

## 🛠 Customization

- **Chunk size**: Edit `chunkSize` in `documentProcessor.js` (default: 1000)
- **Top-k results**: Change `k` in `vectorStore.js` `queryVectorStore()` (default: 5)
- **Model**: Change `model` in `llm.js` (e.g., `gemini-1.5-pro`)
- **Temperature**: Adjust in `llm.js` (0 = deterministic, 1 = creative)

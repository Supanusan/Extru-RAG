import { useState, useRef, useEffect, useCallback } from "react";

const API = "http://localhost:5000/api";

// ─── API helpers ─────────────────────────────────────────────
async function api(method, path, body) {
  const opts = { method, headers: {} };
  if (body instanceof FormData) opts.body = body;
  else if (body) { opts.headers["Content-Type"] = "application/json"; opts.body = JSON.stringify(body); }
  const res = await fetch(`${API}${path}`, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

// ─── Icons ────────────────────────────────────────────────────
const Icon = ({ d, size = 20, stroke = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const Icons = {
  upload: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12",
  file: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6",
  text: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8",
  trash: "M3 6h18M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2",
  send: "M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z",
  bot: "M12 2a2 2 0 012 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 017 7H3a7 7 0 017-7h1V5.73A2 2 0 0110 4a2 2 0 012-2zM5 14v1a7 7 0 0014 0v-1",
  user: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z",
  plus: "M12 5v14M5 12h14",
  x: "M18 6L6 18M6 6l12 12",
  check: "M20 6L9 17l-5-5",
  clear: "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16",
  source: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
};

// ─── Components ───────────────────────────────────────────────
function Badge({ type }) {
  const map = {
    "application/pdf": { label: "PDF", color: "#ef4444" },
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": { label: "DOCX", color: "#3b82f6" },
    "text/plain": { label: "TXT", color: "#10b981" },
    text: { label: "TEXT", color: "#8b5cf6" },
  };
  const info = map[type] || { label: "DOC", color: "#6b7280" };
  return (
    <span style={{
      background: info.color + "22", color: info.color,
      border: `1px solid ${info.color}44`,
      borderRadius: 4, fontSize: 10, fontWeight: 700,
      padding: "1px 6px", letterSpacing: 1
    }}>
      {info.label}
    </span>
  );
}

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 4000); return () => clearTimeout(t); }, []);
  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 1000,
      background: type === "error" ? "#450a0a" : "#052e16",
      border: `1px solid ${type === "error" ? "#dc2626" : "#16a34a"}`,
      color: type === "error" ? "#fca5a5" : "#86efac",
      padding: "12px 20px", borderRadius: 12, fontSize: 14,
      display: "flex", alignItems: "center", gap: 10,
      boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
      animation: "slideIn 0.3s ease",
    }}>
      <span>{type === "error" ? "✕" : "✓"}</span>
      {msg}
      <button onClick={onClose} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", marginLeft: 8 }}>×</button>
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div style={{
      display: "flex", justifyContent: isUser ? "flex-end" : "flex-start",
      marginBottom: 16, gap: 12, alignItems: "flex-start",
    }}>
      {!isUser && (
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0, boxShadow: "0 0 20px #6366f144",
        }}>
          <Icon d={Icons.bot} size={18} stroke="#fff" />
        </div>
      )}
      <div style={{ maxWidth: "75%" }}>
        <div style={{
          padding: "12px 16px",
          background: isUser
            ? "linear-gradient(135deg, #4f46e5, #7c3aed)"
            : "rgba(255,255,255,0.05)",
          border: isUser ? "none" : "1px solid rgba(255,255,255,0.1)",
          borderRadius: isUser ? "18px 18px 4px 18px" : "4px 18px 18px 18px",
          color: "#e2e8f0",
          fontSize: 14, lineHeight: 1.7,
          whiteSpace: "pre-wrap",
          boxShadow: isUser ? "0 4px 20px #4f46e544" : "none",
        }}>
          {msg.content}
        </div>
        {msg.sources?.length > 0 && (
          <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 6 }}>
            {msg.sources.map((s, i) => (
              <div key={i} style={{
                fontSize: 11, padding: "4px 10px",
                background: "rgba(99,102,241,0.1)",
                border: "1px solid rgba(99,102,241,0.3)",
                borderRadius: 20, color: "#a5b4fc",
                display: "flex", alignItems: "center", gap: 4,
              }}>
                <Icon d={Icons.source} size={11} />
                {s.source}
              </div>
            ))}
          </div>
        )}
        <div style={{ fontSize: 11, color: "#64748b", marginTop: 4, textAlign: isUser ? "right" : "left" }}>
          {new Date(msg.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </div>
      </div>
      {isUser && (
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: "rgba(255,255,255,0.1)",
          border: "1px solid rgba(255,255,255,0.15)",
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <Icon d={Icons.user} size={18} />
        </div>
      )}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("chat"); // chat | docs | add-text
  const [messages, setMessages] = useState([{
    role: "assistant",
    content: "👋 Hello! I'm your RAG assistant powered by Gemini. Upload documents or add text, then ask me anything about them!",
    ts: Date.now(),
  }]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [toast, setToast] = useState(null);
  const [textInput, setTextInput] = useState("");
  const [textName, setTextName] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const showToast = (msg, type = "success") => setToast({ msg, type });

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  useEffect(() => { loadDocuments(); }, []);

  async function loadDocuments() {
    try {
      const data = await api("GET", "/documents");
      setDocuments(data.documents || []);
    } catch {}
  }

  async function handleUpload(file) {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const data = await api("POST", "/upload", fd);
      showToast(data.message);
      loadDocuments();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setUploading(false);
    }
  }

  async function handleAddText() {
    if (!textInput.trim()) return;
    setUploading(true);
    try {
      const data = await api("POST", "/add-text", { text: textInput, name: textName || "Direct Text" });
      showToast(data.message);
      setTextInput("");
      setTextName("");
      loadDocuments();
      setTab("docs");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setUploading(false);
    }
  }

  async function handleQuery() {
    if (!question.trim() || loading) return;
    const q = question.trim();
    setQuestion("");
    setMessages(prev => [...prev, { role: "user", content: q, ts: Date.now() }]);
    setLoading(true);
    try {
      const data = await api("POST", "/query", { question: q });
      setMessages(prev => [...prev, {
        role: "assistant", content: data.answer,
        sources: data.sources, ts: Date.now(),
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: "assistant", content: `Error: ${err.message}`, ts: Date.now(),
      }]);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(docId) {
    try {
      await api("DELETE", `/documents/${docId}`);
      showToast("Document removed");
      loadDocuments();
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function handleClearAll() {
    if (!confirm("Clear all documents?")) return;
    try {
      await api("DELETE", "/clear");
      showToast("All documents cleared");
      loadDocuments();
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  }, []);

  const sidebarItems = [
    { id: "chat", icon: Icons.bot, label: "Chat" },
    { id: "docs", icon: Icons.file, label: "Documents" },
    { id: "add-text", icon: Icons.text, label: "Add Text" },
  ];

  return (
    <div style={{
      display: "flex", height: "100vh", fontFamily: "'Inter', sans-serif",
      background: "#0a0a0f", color: "#e2e8f0", overflow: "hidden",
    }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 2px; }
        textarea, input { outline: none; font-family: inherit; }
        @keyframes slideIn { from { transform: translateX(20px); opacity: 0; } to { transform: none; opacity: 1; } }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* Sidebar */}
      <div style={{
        width: 72, background: "#0f0f1a",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        display: "flex", flexDirection: "column",
        alignItems: "center", padding: "20px 0", gap: 8,
      }}>
        {/* Logo */}
        <div style={{
          width: 44, height: 44,
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 20, marginBottom: 16, boxShadow: "0 0 30px #6366f144",
        }}>⚡</div>

        {sidebarItems.map(item => (
          <button key={item.id} onClick={() => setTab(item.id)} title={item.label} style={{
            width: 48, height: 48, borderRadius: 12, border: "none",
            background: tab === item.id ? "rgba(99,102,241,0.2)" : "transparent",
            color: tab === item.id ? "#818cf8" : "#64748b",
            cursor: "pointer", display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", gap: 4,
            transition: "all 0.2s",
            outline: tab === item.id ? "1px solid rgba(99,102,241,0.3)" : "none",
          }}>
            <Icon d={item.icon} size={20} />
            <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: 0.5 }}>{item.label}</span>
          </button>
        ))}

        <div style={{ flex: 1 }} />

        <div style={{
          width: 8, height: 8, borderRadius: "50%",
          background: "#22c55e",
          boxShadow: "0 0 8px #22c55e",
          marginBottom: 8,
        }} title="Server connected" />
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Header */}
        <div style={{
          padding: "16px 24px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "#0f0f1a",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 700, color: "#f8fafc", letterSpacing: -0.5 }}>
              {tab === "chat" ? "AI Assistant" : tab === "docs" ? "Documents" : "Add Text"}
            </h1>
            <p style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
              {documents.length} document{documents.length !== 1 ? "s" : ""} in knowledge base
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              padding: "6px 14px",
              background: "rgba(99,102,241,0.1)",
              border: "1px solid rgba(99,102,241,0.2)",
              borderRadius: 20, fontSize: 12, color: "#818cf8",
              display: "flex", alignItems: "center", gap: 6,
            }}>
              <span style={{ fontSize: 8 }}>●</span> Gemini 1.5 Flash + FAISS
            </div>
          </div>
        </div>

        {/* Content */}
        {tab === "chat" && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
            {/* Messages */}
            <div style={{ flex: 1, overflow: "auto", padding: "24px" }}>
              {messages.map((msg, i) => <Message key={i} msg={msg} />)}
              {loading && (
                <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "8px 0" }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: "50%",
                    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <Icon d={Icons.bot} size={18} stroke="#fff" />
                  </div>
                  <div style={{ display: "flex", gap: 6, padding: "12px 16px", background: "rgba(255,255,255,0.05)", borderRadius: "4px 18px 18px 18px", border: "1px solid rgba(255,255,255,0.1)" }}>
                    {[0, 1, 2].map(i => (
                      <div key={i} style={{
                        width: 8, height: 8, borderRadius: "50%",
                        background: "#6366f1",
                        animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                      }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div style={{
              padding: "16px 24px",
              borderTop: "1px solid rgba(255,255,255,0.06)",
              background: "#0f0f1a",
            }}>
              <div style={{
                display: "flex", gap: 12, alignItems: "flex-end",
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 16, padding: "12px 16px",
                transition: "border-color 0.2s",
              }}>
                <textarea
                  value={question}
                  onChange={e => setQuestion(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleQuery(); } }}
                  placeholder="Ask anything about your documents…"
                  rows={1}
                  style={{
                    flex: 1, background: "none", border: "none", color: "#e2e8f0",
                    fontSize: 14, resize: "none", lineHeight: 1.6,
                    maxHeight: 120, overflowY: "auto",
                  }}
                  onInput={e => {
                    e.target.style.height = "auto";
                    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                  }}
                />
                <button onClick={handleQuery} disabled={!question.trim() || loading} style={{
                  width: 40, height: 40, borderRadius: 12, border: "none",
                  background: question.trim() && !loading ? "linear-gradient(135deg, #4f46e5, #7c3aed)" : "rgba(255,255,255,0.05)",
                  color: question.trim() && !loading ? "#fff" : "#475569",
                  cursor: question.trim() && !loading ? "pointer" : "default",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.2s", flexShrink: 0,
                  boxShadow: question.trim() && !loading ? "0 4px 20px #4f46e544" : "none",
                }}>
                  <Icon d={Icons.send} size={16} />
                </button>
              </div>
              <p style={{ fontSize: 11, color: "#475569", textAlign: "center", marginTop: 10 }}>
                Enter to send • Shift+Enter for new line • RAG-powered by Gemini + FAISS
              </p>
            </div>
          </div>
        )}

        {tab === "docs" && (
          <div style={{ flex: 1, overflow: "auto", padding: 24 }}>
            {/* Upload zone */}
            <div
              onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: `2px dashed ${isDragging ? "#6366f1" : "rgba(255,255,255,0.12)"}`,
                borderRadius: 16, padding: 40, textAlign: "center",
                cursor: "pointer", marginBottom: 24,
                background: isDragging ? "rgba(99,102,241,0.05)" : "rgba(255,255,255,0.02)",
                transition: "all 0.2s",
              }}>
              <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt" style={{ display: "none" }}
                onChange={e => handleUpload(e.target.files[0])} />
              {uploading ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 40, height: 40, border: "3px solid #6366f1", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                  <p style={{ color: "#818cf8", fontSize: 14 }}>Processing document…</p>
                </div>
              ) : (
                <>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>📂</div>
                  <p style={{ color: "#94a3b8", fontSize: 15, fontWeight: 500 }}>Drop files here or click to upload</p>
                  <p style={{ color: "#64748b", fontSize: 12, marginTop: 6 }}>Supports PDF, DOCX, TXT — up to 50MB</p>
                </>
              )}
            </div>

            {/* Document list */}
            {documents.length > 0 && (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <h3 style={{ fontSize: 14, fontWeight: 600, color: "#94a3b8" }}>
                    Knowledge Base ({documents.length})
                  </h3>
                  <button onClick={handleClearAll} style={{
                    background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)",
                    color: "#f87171", borderRadius: 8, padding: "6px 12px",
                    fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                  }}>
                    <Icon d={Icons.clear} size={13} /> Clear All
                  </button>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {documents.map(doc => (
                    <div key={doc.id} style={{
                      display: "flex", alignItems: "center", gap: 14,
                      padding: "14px 18px",
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.07)",
                      borderRadius: 12,
                    }}>
                      <div style={{ fontSize: 24 }}>
                        {doc.name.endsWith(".pdf") ? "📄" : doc.name.endsWith(".docx") ? "📝" : "📃"}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: 14, fontWeight: 500, color: "#e2e8f0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {doc.name}
                        </p>
                        <p style={{ fontSize: 11, color: "#64748b", marginTop: 3 }}>
                          {doc.chunks} chunks · {new Date(doc.addedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <button onClick={() => handleDelete(doc.id)} style={{
                        width: 32, height: 32, borderRadius: 8, border: "none",
                        background: "rgba(239,68,68,0.1)", color: "#f87171",
                        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                      }}>
                        <Icon d={Icons.trash} size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {documents.length === 0 && !uploading && (
              <div style={{ textAlign: "center", padding: 40, color: "#475569" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🗃️</div>
                <p>No documents yet. Upload files to get started!</p>
              </div>
            )}
          </div>
        )}

        {tab === "add-text" && (
          <div style={{ flex: 1, overflow: "auto", padding: 24 }}>
            <div style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 16, padding: 24,
            }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 20, color: "#94a3b8" }}>
                Add Text to Knowledge Base
              </h3>

              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block", marginBottom: 8 }}>
                  NAME / LABEL
                </label>
                <input
                  value={textName}
                  onChange={e => setTextName(e.target.value)}
                  placeholder="e.g. Company FAQ, Meeting Notes…"
                  style={{
                    width: "100%", padding: "10px 14px",
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 10, color: "#e2e8f0", fontSize: 14,
                  }}
                />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block", marginBottom: 8 }}>
                  TEXT CONTENT
                </label>
                <textarea
                  value={textInput}
                  onChange={e => setTextInput(e.target.value)}
                  placeholder="Paste or type your text here…"
                  rows={14}
                  style={{
                    width: "100%", padding: "12px 14px",
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 10, color: "#e2e8f0", fontSize: 14,
                    resize: "vertical", lineHeight: 1.7,
                  }}
                />
              </div>

              <button
                onClick={handleAddText}
                disabled={!textInput.trim() || uploading}
                style={{
                  padding: "12px 28px",
                  background: textInput.trim() && !uploading ? "linear-gradient(135deg, #4f46e5, #7c3aed)" : "rgba(255,255,255,0.05)",
                  border: "none", borderRadius: 10, color: textInput.trim() && !uploading ? "#fff" : "#475569",
                  fontSize: 14, fontWeight: 600, cursor: textInput.trim() && !uploading ? "pointer" : "default",
                  display: "flex", alignItems: "center", gap: 8,
                  boxShadow: textInput.trim() && !uploading ? "0 4px 20px #4f46e544" : "none",
                  transition: "all 0.2s",
                }}>
                {uploading ? (
                  <>
                    <div style={{ width: 16, height: 16, border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                    Processing…
                  </>
                ) : (
                  <><Icon d={Icons.plus} size={16} /> Add to Knowledge Base</>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

const express = require("express");
const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "notes.json");

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]", "utf8");
}

function readNotes() {
  ensureStore();
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Could not read notes store:", error.message);
    return [];
  }
}

function writeNotes(notes) {
  ensureStore();
  fs.writeFileSync(DATA_FILE, JSON.stringify(notes, null, 2), "utf8");
}

// GET /api/notes - return all notes, newest first
app.get("/api/notes", (req, res) => {
  const notes = readNotes().sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  res.json(notes);
});

// POST /api/notes - create a note
app.post("/api/notes", (req, res) => {
  const title = String(req.body.title || "").trim();
  const content = String(req.body.content || "").trim();

  if (!title || !content) {
    return res.status(400).json({ error: "Both title and content are required." });
  }

  const now = new Date().toISOString();
  const note = { id: randomUUID(), title, content, createdAt: now, updatedAt: now };
  const notes = readNotes();
  notes.push(note);
  writeNotes(notes);
  res.status(201).json(note);
});

// PUT /api/notes/:id - update an existing note
app.put("/api/notes/:id", (req, res) => {
  const notes = readNotes();
  const index = notes.findIndex(note => note.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Note not found." });

  const title = String(req.body.title || "").trim();
  const content = String(req.body.content || "").trim();
  if (!title || !content) {
    return res.status(400).json({ error: "Both title and content are required." });
  }

  notes[index] = { ...notes[index], title, content, updatedAt: new Date().toISOString() };
  writeNotes(notes);
  res.json(notes[index]);
});

// DELETE /api/notes/:id - delete a note
app.delete("/api/notes/:id", (req, res) => {
  const notes = readNotes();
  const remaining = notes.filter(note => note.id !== req.params.id);
  if (remaining.length === notes.length) {
    return res.status(404).json({ error: "Note not found." });
  }
  writeNotes(remaining);
  res.json({ message: "Note deleted successfully." });
});

// Friendly health endpoint
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// Serve the app for unknown non-API routes (useful for simple deployments)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  ensureStore();
  console.log(`Quick Note Application running at http://localhost:${PORT}`);
});

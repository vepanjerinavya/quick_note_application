const API_URL = "/api/notes";

const form = document.getElementById("note-form");
const titleInput = document.getElementById("title-input");
const contentInput = document.getElementById("content-input");
const saveButton = document.getElementById("save-button");
const cancelButton = document.getElementById("cancel-edit");
const formHeading = document.getElementById("form-heading");
const notesGrid = document.getElementById("notes-grid");
const emptyState = document.getElementById("empty-state");
const noResults = document.getElementById("no-results");
const noteCount = document.getElementById("note-count");
const searchInput = document.getElementById("search-input");
const message = document.getElementById("message");
const charCount = document.getElementById("char-count");

let notes = [];
let editingId = null;

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

function showMessage(text = "") {
  message.textContent = text;
}

function updateCharacterCount() {
  charCount.textContent = `${contentInput.value.length} / 5000`;
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric", month: "short", year: "numeric"
  }).format(new Date(dateString));
}

function createNoteCard(note) {
  const article = document.createElement("article");
  article.className = "note-card";

  const title = document.createElement("h3");
  title.textContent = note.title;

  const content = document.createElement("p");
  content.textContent = note.content;

  const date = document.createElement("span");
  date.className = "note-date";
  date.textContent = `Updated ${formatDate(note.updatedAt)}`;

  const actions = document.createElement("div");
  actions.className = "note-actions";

  const editButton = document.createElement("button");
  editButton.className = "icon-button";
  editButton.type = "button";
  editButton.title = "Edit note";
  editButton.setAttribute("aria-label", `Edit ${note.title}`);
  editButton.textContent = "✎";
  editButton.addEventListener("click", () => beginEdit(note));

  const deleteButton = document.createElement("button");
  deleteButton.className = "icon-button";
  deleteButton.type = "button";
  deleteButton.title = "Delete note";
  deleteButton.setAttribute("aria-label", `Delete ${note.title}`);
  deleteButton.textContent = "×";
  deleteButton.addEventListener("click", () => deleteNote(note.id));

  actions.append(editButton, deleteButton);
  article.append(actions, title, content, date);
  return article;
}

function renderNotes() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const filtered = notes.filter(note =>
    note.title.toLowerCase().includes(searchTerm) ||
    note.content.toLowerCase().includes(searchTerm)
  );

  notesGrid.replaceChildren(...filtered.map(createNoteCard));
  noteCount.textContent = String(notes.length);
  emptyState.classList.toggle("hidden", notes.length !== 0);
  noResults.classList.toggle("hidden", notes.length === 0 || filtered.length !== 0);
}

async function loadNotes() {
  try {
    notes = await request(API_URL);
    renderNotes();
    showMessage();
  } catch (error) {
    showMessage(error.message);
  }
}

function resetForm() {
  form.reset();
  editingId = null;
  formHeading.textContent = "Create a note";
  saveButton.innerHTML = "<span>＋</span> Save note";
  cancelButton.classList.add("hidden");
  updateCharacterCount();
}

function beginEdit(note) {
  editingId = note.id;
  titleInput.value = note.title;
  contentInput.value = note.content;
  formHeading.textContent = "Edit your note";
  saveButton.innerHTML = "<span>✓</span> Update note";
  cancelButton.classList.remove("hidden");
  updateCharacterCount();
  titleInput.focus();
  form.scrollIntoView({ behavior: "smooth", block: "center" });
}

async function deleteNote(id) {
  const note = notes.find(item => item.id === id);
  if (!note || !window.confirm(`Delete "${note.title}"?`)) return;

  try {
    await request(`${API_URL}/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (editingId === id) resetForm();
    await loadNotes();
  } catch (error) {
    showMessage(error.message);
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  if (!title || !content) {
    showMessage("Please enter both a title and note content.");
    return;
  }

  saveButton.disabled = true;
  saveButton.textContent = editingId ? "Updating..." : "Saving...";
  try {
    const url = editingId ? `${API_URL}/${encodeURIComponent(editingId)}` : API_URL;
    await request(url, {
      method: editingId ? "PUT" : "POST",
      body: JSON.stringify({ title, content })
    });
    resetForm();
    await loadNotes();
  } catch (error) {
    showMessage(error.message);
  } finally {
    saveButton.disabled = false;
    if (editingId) saveButton.textContent = "Update note";
    else saveButton.innerHTML = "<span>＋</span> Save note";
  }
});

cancelButton.addEventListener("click", resetForm);
searchInput.addEventListener("input", renderNotes);
contentInput.addEventListener("input", updateCharacterCount);

updateCharacterCount();
loadNotes();

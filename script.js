const STORAGE_KEY = "myNotesApp";

const notesContainer = document.getElementById("notesContainer");
const emptyState = document.getElementById("emptyState");
const noteModal = document.getElementById("noteModal");
const noteForm = document.getElementById("noteForm");
const noteId = document.getElementById("noteId");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const modalTitle = document.getElementById("modalTitle");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

let notes = loadNotes();

function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function getVisibleNotes() {
  const searchTerm = searchInput.value.trim().toLowerCase();

  let result = notes.filter(note =>
    note.title.toLowerCase().includes(searchTerm) ||
    note.content.toLowerCase().includes(searchTerm)
  );

  switch (sortSelect.value) {
    case "oldest":
      result.sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt));
      break;
    case "az":
      result.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case "za":
      result.sort((a, b) => b.title.localeCompare(a.title));
      break;
    default:
      result.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }

  return result;
}

function renderNotes() {
  const visibleNotes = getVisibleNotes();

  notesContainer.innerHTML = "";

  visibleNotes.forEach(note => {
    const card = document.createElement("article");
    card.className = "note-card";

    card.innerHTML = `
      <h3>${escapeHTML(note.title)}</h3>
      <p class="note-content">${escapeHTML(note.content)}</p>
      <p class="note-date">Updated: ${formatDate(note.updatedAt)}</p>
      <div class="note-actions">
        <button onclick="editNote('${note.id}')">Edit</button>
        <button class="delete-btn" onclick="deleteNote('${note.id}')">Delete</button>
      </div>
    `;

    notesContainer.appendChild(card);
  });

  emptyState.style.display = visibleNotes.length === 0 ? "block" : "none";

  if (notes.length > 0 && visibleNotes.length === 0) {
    emptyState.querySelector("h2").textContent = "No matching notes";
    emptyState.querySelector("p").textContent = "Try a different search term.";
    emptyState.querySelector("button").style.display = "none";
  } else {
    emptyState.querySelector("h2").textContent = "No notes yet";
    emptyState.querySelector("p").textContent = "Create your first note to get started.";
    emptyState.querySelector("button").style.display = "inline-block";
  }
}

function openNewNote() {
  noteForm.reset();
  noteId.value = "";
  modalTitle.textContent = "New Note";
  noteModal.classList.remove("hidden");
  titleInput.focus();
}

function closeModal() {
  noteModal.classList.add("hidden");
}

function editNote(id) {
  const note = notes.find(n => n.id === id);
  if (!note) return;

  noteId.value = note.id;
  titleInput.value = note.title;
  contentInput.value = note.content;
  modalTitle.textContent = "Edit Note";
  noteModal.classList.remove("hidden");
  titleInput.focus();
}

function deleteNote(id) {
  const note = notes.find(n => n.id === id);

  if (!note) return;

  if (confirm(`Delete "${note.title}"?`)) {
    notes = notes.filter(n => n.id !== id);
    saveNotes();
    renderNotes();
  }
}

noteForm.addEventListener("submit", event => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  if (!title || !content) return;

  const existingId = noteId.value;

  if (existingId) {
    const note = notes.find(n => n.id === existingId);

    if (note) {
      note.title = title;
      note.content = content;
      note.updatedAt = new Date().toISOString();
    }
  } else {
    notes.push({
      id: Date.now().toString(),
      title,
      content,
      updatedAt: new Date().toISOString()
    });
  }

  saveNotes();
  renderNotes();
  closeModal();
});

document.getElementById("newNoteBtn").addEventListener("click", openNewNote);
document.getElementById("emptyNewBtn").addEventListener("click", openNewNote);
document.getElementById("closeModalBtn").addEventListener("click", closeModal);
document.getElementById("cancelBtn").addEventListener("click", closeModal);
searchInput.addEventListener("input", renderNotes);
sortSelect.addEventListener("change", renderNotes);

noteModal.addEventListener("click", event => {
  if (event.target === noteModal) closeModal();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeModal();
});

renderNotes();

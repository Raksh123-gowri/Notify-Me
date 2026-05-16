// Application State Engine tracking runtime dynamic data structures
let appState = {
    currentUser: null,
    notes: [],
    activeNoteId: null
};

// --- MODULE 1: USER LOGIN MANAGEMENT ---
function login() {
    const usernameInput = document.getElementById('login-username').value.trim();
    
    if (!usernameInput) {
        alert('Please enter a username to access the demo workspace.');
        return;
    }

    appState.currentUser = usernameInput;
    document.getElementById('welcome-user').innerText = `Hi, ${usernameInput}`;
    
    // Switch dynamic viewports using visibility classes
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('main-app').classList.remove('hidden');

    // Load custom isolated user profile data collections
    loadUserData();
}

function logout() {
    appState.currentUser = null;
    appState.activeNoteId = null;
    appState.notes = [];
    
    document.getElementById('login-username').value = '';
    document.getElementById('login-password').value = '';
    
    document.getElementById('main-app').classList.add('hidden');
    document.getElementById('auth-screen').classList.remove('hidden');
}

// --- DATA ACCESS LAYER (LOCAL STORAGE PERSISTENCE) ---
function loadUserData() {
    const storageKey = `notebook_${appState.currentUser.toLowerCase()}`;
    const savedNotes = localStorage.getItem(storageKey);
    
    if (savedNotes) {
        appState.notes = JSON.parse(savedNotes);
    } else {
        // Fallback placeholder default note object collection
        appState.notes = [
            {
                id: 'default-1',
                title: '💡 Project Brainstorming Ideas',
                content: '1. Create minimalist interface using regular CSS.\n2. Add instant LocalStorage engine sync arrays.\n3. Make searching operate in realtime using character inputs.',
                updatedAt: new Date().toLocaleString()
            }
        ];
        saveToLocalStorage();
    }
    renderNotes();
    closeWorkspace();
}

function saveToLocalStorage() {
    if (appState.currentUser) {
        const storageKey = `notebook_${appState.currentUser.toLowerCase()}`;
        localStorage.setItem(storageKey, JSON.stringify(appState.notes));
    }
}

// --- MODULE 4: VIEW AND SEARCH COMPONENT LOGIC ---
function renderNotes() {
    const listContainer = document.getElementById('notes-list');
    const searchQuery = document.getElementById('search-input').value.toLowerCase();
    
    listContainer.innerHTML = '';

    // Filter array dataset conditionally against matching criteria
    const filteredNotes = appState.notes.filter(note => {
        return note.title.toLowerCase().includes(searchQuery) || 
               note.content.toLowerCase().includes(searchQuery);
    });

    if (filteredNotes.length === 0) {
        listContainer.innerHTML = `
            <div style="text-align: center; padding: 32px 16px; color: #94a3b8; font-size: 14px;">
                <i class="fas fa-folder-open" style="display: block; font-size: 24px; margin-bottom: 8px; color: #cbd5e1;"></i>
                No matching notes found
            </div>`;
        return;
    }

    filteredNotes.forEach(note => {
        const isActive = note.id === appState.activeNoteId;
        const noteItem = document.createElement('div');
        
        // Target active items explicitly with structural styling modifiers
        noteItem.className = `note-card ${isActive ? 'active' : ''}`;
        noteItem.onclick = () => openNoteWorkspace(note.id);
        
        const displayTitle = note.title.trim() || 'Untitled Note';
        const displayBody = note.content.trim() || 'No additional content details...';

        noteItem.innerHTML = `
            <h4>${displayTitle}</h4>
            <p>${displayBody}</p>
            <span>${note.updatedAt}</span>
        `;
        listContainer.appendChild(noteItem);
    });
}

// --- MODULE 2 & 3: CREATE, EDIT & AUTO-UPDATE LOGIC ---
function createNewNote() {
    const newNote = {
        id: 'note_' + Date.now(),
        title: '',
        content: '',
        updatedAt: new Date().toLocaleString()
    };

    appState.notes.unshift(newNote); // Move newly created element directly to the top 
    saveToLocalStorage();
    renderNotes();
    openNoteWorkspace(newNote.id);
    document.getElementById('note-title').focus();
}

function openNoteWorkspace(noteId) {
    appState.activeNoteId = noteId;
    const note = appState.notes.find(n => n.id === noteId);

    if (!note) return;

    // Direct layout panel component shifts
    document.getElementById('empty-state').classList.add('hidden');
    document.getElementById('note-workspace').classList.remove('hidden');

    // Populate interface elements matching target model references
    document.getElementById('note-title').value = note.title;
    document.getElementById('note-content').value = note.content;
    document.getElementById('note-timestamp').innerHTML = `<i class="far fa-clock"></i> Last saved: ${note.updatedAt}`;

    renderNotes();
}

function autoSaveNote() {
    if (!appState.activeNoteId) return;

    const targetNote = appState.notes.find(n => n.id === appState.activeNoteId);
    if (!targetNote) return;

    // Mutate internal state on typing modification inputs
    targetNote.title = document.getElementById('note-title').value;
    targetNote.content = document.getElementById('note-content').value;
    targetNote.updatedAt = new Date().toLocaleString();

    document.getElementById('note-timestamp').innerHTML = `<i class="far fa-clock"></i> Syncing changes...`;

    saveToLocalStorage();
    renderNotes(); // Instant live update inside left sidebar previews
    
    document.getElementById('note-timestamp').innerHTML = `<i class="far fa-clock"></i> Auto-saved: ${targetNote.updatedAt}`;
}

function deleteCurrentNote() {
    if (!appState.activeNoteId) return;

    if (confirm('Are you sure you want to permanently delete this note?')) {
        appState.notes = appState.notes.filter(n => n.id !== appState.activeNoteId);
        saveToLocalStorage();
        renderNotes();
        closeWorkspace();
    }
}

function closeWorkspace() {
    appState.activeNoteId = null;
    document.getElementById('note-workspace').classList.add('hidden');
    document.getElementById('empty-state').classList.remove('hidden');
    renderNotes();
}
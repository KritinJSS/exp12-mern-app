import { useEffect, useState } from 'react'
import './App.css'

const API = '/api/notes'

function App() {
  const [notes, setNotes] = useState([])
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [editingId, setEditingId] = useState(null)

  const loadNotes = () => fetch(API).then((res) => res.json()).then(setNotes)

  useEffect(() => {
    loadNotes()
  }, [])

  const resetForm = () => {
    setTitle('')
    setText('')
    setEditingId(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (title.trim() === '' || text.trim() === '') return

    await fetch(editingId === null ? API : `${API}/${editingId}`, {
      method: editingId === null ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, text }),
    })
    resetForm()
    loadNotes()
  }

  const startEdit = (note) => {
    setTitle(note.title)
    setText(note.text)
    setEditingId(note._id)
  }

  const deleteNote = async (id) => {
    await fetch(`${API}/${id}`, { method: 'DELETE' })
    if (editingId === id) resetForm()
    loadNotes()
  }

  return (
    <div className="app">
      <h1>MERN Notes App</h1>

      <form onSubmit={handleSubmit} className="form">
        <input
          type="text"
          placeholder="Note title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          rows="3"
          placeholder="Write your note..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="actions">
          <button type="submit" className="btn primary">
            {editingId === null ? 'Add Note' : 'Update Note'}
          </button>
          {editingId !== null && (
            <button type="button" className="btn" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="notes">
        {notes.length === 0 && <p className="empty">No notes yet. Add one above.</p>}
        {notes.map((note) => (
          <div className="note" key={note._id}>
            <h3>{note.title}</h3>
            <p>{note.text}</p>
            <div className="actions">
              <button className="btn" onClick={() => startEdit(note)}>Edit</button>
              <button className="btn danger" onClick={() => deleteNote(note._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
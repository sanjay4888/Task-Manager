import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/tasks'

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('medium')
  const [filter, setFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)

  const fetchTasks = async () => {
    const res = await axios.get(API_URL)
    setTasks(res.data)
  }

  const addTask = async (e) => {
    e.preventDefault()
    if (!title.trim()) return
    await axios.post(API_URL, { 
      title, 
      notes, 
      dueDate: dueDate || null, 
      priority 
    })
    setTitle('')
    setNotes('')
    setDueDate('')
    setPriority('medium')
    setShowForm(false)
    fetchTasks()
  }

  const toggleTask = async (task) => {
    await axios.put(`${API_URL}/${task._id}`, { 
      ...task, 
      completed: !task.completed 
    })
    fetchTasks()
  }

  const deleteTask = async (id) => {
    await axios.delete(`${API_URL}/${id}`)
    fetchTasks()
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed
    if (filter === 'completed') return task.completed
    return true
  })

  const formatDate = (date) => {
    if (!date) return ''
    return new Date(date).toLocaleDateString('en-IN', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    })
  }

  return (
    <div className="app">
      <div className="container">
        <h1>Task Manager Pro</h1>
        
        {!showForm ? (
          <button className="add-btn" onClick={() => setShowForm(true)}>
            + New Task
          </button>
        ) : (
          <form onSubmit={addTask} className="task-form">
            <input 
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Task title..."
              required
            />
            <textarea 
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Notes (optional)..."
              rows="2"
            />
            <div className="form-row">
              <input 
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
              />
              <select value={priority} onChange={e => setPriority(e.target.value)}>
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>
            <div className="form-actions">
              <button type="button" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit">Add Task</button>
            </div>
          </form>
        )}

        <div className="filters">
          <button 
            className={filter === 'all' ? 'active' : ''} 
            onClick={() => setFilter('all')}
          >
            All ({tasks.length})
          </button>
          <button 
            className={filter === 'active' ? 'active' : ''} 
            onClick={() => setFilter('active')}
          >
            Active ({tasks.filter(t => !t.completed).length})
          </button>
          <button 
            className={filter === 'completed' ? 'active' : ''} 
            onClick={() => setFilter('completed')}
          >
            Completed ({tasks.filter(t => t.completed).length})
          </button>
        </div>

        <div className="tasks">
  {filteredTasks.map(task => (
    <div key={task._id} className={`task ${task.completed ? 'done' : ''} priority-${task.priority}`}>
      <div className="task-left">
        <span 
          className="checkbox" 
          onClick={() => toggleTask(task)}
        >
          {task.completed ? '✓' : '○'}
        </span>
        <div className="task-content">
          <span className="task-title">{task.title}</span>
          {task.notes && <p className="task-notes">{task.notes}</p>}
          {task.dueDate && (
            <p className="task-date">Due: {formatDate(task.dueDate)}</p>
          )}
        </div>
      </div>
      <div className="task-actions">
        <span className={`priority-badge ${task.priority}`}>
          {task.priority}
        </span>
        <button onClick={() => deleteTask(task._id)}>Delete</button>
      </div>
    </div>
  ))}
</div>
      </div>
    </div>
  )
}

export default App
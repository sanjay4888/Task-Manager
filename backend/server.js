const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log(err));

// Updated Schema with new fields
const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  notes: { type: String, default: '' },
  dueDate: { type: Date, default: null },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  completed: { type: Boolean, default: false },
}, { timestamps: true });

const Task = mongoose.model('Task', taskSchema);

// GET all tasks
app.get('/tasks', async (req, res) => {
  const tasks = await Task.find().sort({ createdAt: -1 });
  res.json(tasks);
});

// POST new task
app.post('/tasks', async (req, res) => {
  const { title, notes, dueDate, priority } = req.body;
  const task = new Task({ title, notes, dueDate, priority });
  await task.save();
  res.status(201).json(task);
});

// PUT update task
app.put('/tasks/:id', async (req, res) => {
  const { title, notes, dueDate, priority, completed } = req.body;
  const task = await Task.findByIdAndUpdate(
    req.params.id, 
    { title, notes, dueDate, priority, completed },
    { new: true }
  );
  res.json(task);
});

// DELETE task
app.delete('/tasks/:id', async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ message: 'Task deleted' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
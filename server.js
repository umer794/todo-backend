import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI;

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch((error) => console.log('❌ MongoDB Error:', error.message));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Todo Backend API is working!' });
});

app.get('/api/todos', async (req, res) => {
  try {
    const Todo = (await import('./models/Todo.js')).default;
    const todos = await Todo.find();
    res.json(todos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/todos', async (req, res) => {
  try {
    const Todo = (await import('./models/Todo.js')).default;
    const { title, description } = req.body;
    
    const newTodo = new Todo({
      title,
      description: description || ''
    });

    const savedTodo = await newTodo.save();
    res.status(201).json(savedTodo);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.put('/api/todos/:id', async (req, res) => {
  try {
    const Todo = (await import('./models/Todo.js')).default;
    const { id } = req.params;
    const updatedTodo = await Todo.findByIdAndUpdate(id, req.body, { new: true });
    
    if (!updatedTodo) {
      return res.status(404).json({ message: 'Todo not found' });
    }
    
    res.json(updatedTodo);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.delete('/api/todos/:id', async (req, res) => {
  try {
    const Todo = (await import('./models/Todo.js')).default;
    const { id } = req.params;
    const deletedTodo = await Todo.findByIdAndDelete(id);
    
    if (!deletedTodo) {
      return res.status(404).json({ message: 'Todo not found' });
    }
    
    res.json({ message: 'Todo deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.delete('/api/todos', async (req, res) => {
  try {
    const Todo = (await import('./models/Todo.js')).default;
    await Todo.deleteMany();
    res.json({ message: 'All todos deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Vercel requires this
export default app;

// For local development
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}
const express = require('express');
const mongoose = require('mongoose');
const mysql = require('mysql2/promise');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');

const app = express();
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static('uploads'));


const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'bharathi2027', 
  database: 'gallery_db'
};

let db;
(async () => {
  try {
    db = await mysql.createConnection(dbConfig);
    console.log('Connected to MySQL');
    await db.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await db.execute(`
      CREATE TABLE IF NOT EXISTS images (
        id INT AUTO_INCREMENT PRIMARY KEY,
        filename VARCHAR(255) NOT NULL,
        path VARCHAR(255) NOT NULL,
        upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } catch (error) {
    console.error('MySQL connection error:', error);
  }
})();

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/gallery', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Feedback schema
const feedbackSchema = new mongoose.Schema({
  text: String,
  submittedAt: { type: Date, default: Date.now }
});

const Feedback = mongoose.model('Feedback', feedbackSchema);

// Review schema
const reviewSchema = new mongoose.Schema({
  text: String,
  author: String,
  rating: Number,
  submittedAt: { type: Date, default: Date.now }
});

const Review = mongoose.model('Review', reviewSchema);

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });


const verifyToken = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ message: 'Access denied' });
  try {
    const verified = jwt.verify(token, 'secretkey');
    req.user = verified;
    next();
  } catch (error) {
    res.status(400).json({ message: 'Invalid token' });
  }
};


app.post('/api/register', async (req, res) => {
  const { email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await db.execute('INSERT INTO users (email, password) VALUES (?, ?)', [email, hashedPassword]);
    const [rows] = await db.execute('SELECT id, email FROM users WHERE email = ?', [email]);
    const user = rows[0];
    const token = jwt.sign({ id: user.id, email: user.email }, 'secretkey');
    res.cookie('token', token, { httpOnly: true, sameSite: 'strict' });
    res.json({ user });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ message: 'Email already exists' });
    } else {
      res.status(500).json({ message: 'Registration failed' });
    }
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return res.status(400).json({ message: 'Invalid email or password' });
    const user = rows[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ message: 'Invalid email or password' });
    const token = jwt.sign({ id: user.id, email: user.email }, 'secretkey');
    res.cookie('token', token, { httpOnly: true, sameSite: 'strict' });
    res.json({ user: { id: user.id, email: user.email } });
  } catch (error) {
    res.status(500).json({ message: 'Login failed' });
  }
});

app.post('/api/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out' });
});

app.post('/api/feedback', async (req, res) => {
  try {
    const feedback = new Feedback({ text: req.body.text });
    await feedback.save();
    res.json({ message: 'Feedback submitted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/reviews', async (req, res) => {
  try {
    const reviews = await Review.find().sort({ submittedAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/reviews', async (req, res) => {
  try {
    const review = new Review({
      text: req.body.text,
      author: req.body.author,
      rating: req.body.rating
    });
    await review.save();
    res.json(review);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/images', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM images ORDER BY upload_date DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/upload', upload.single('image'), async (req, res) => {
  try {
    const [result] = await db.execute('INSERT INTO images (filename, path) VALUES (?, ?)', [
      req.file.filename,
      `/uploads/${req.file.filename}`
    ]);
    const [rows] = await db.execute('SELECT * FROM images WHERE id = ?', [result.insertId]);
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/images/clear', async (req, res) => {
  try {
    await db.execute('DELETE FROM images');
    res.json({ message: 'All images cleared successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

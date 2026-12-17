const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bookRoutes = require('./routes/bookRoutes');
const Book = require('./models/Book');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/books', bookRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// Production: serve static build of frontend if available
const frontendDistPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendDistPath));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  const indexPath = path.join(frontendDistPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(200).send('DevShelf API is running. Start frontend in dev mode or run "npm run build" in frontend.');
    }
  });
});

// Seed sample books if database is empty
async function seedDefaultBooksIfEmpty() {
  try {
    const count = await Book.countDocuments();
    if (count === 0) {
      console.log('📚 Database empty. Seeding initial developer shelf...');
      await Book.insertMany([
        {
          title: 'Designing Data-Intensive Applications',
          author: 'Martin Kleppmann',
          coverUrl: 'https://covers.openlibrary.org/b/id/8313460-M.jpg',
          openLibraryKey: '/works/OL17352726W',
          status: 'Currently Reading',
          currentPage: 215,
          totalPages: 616,
          rating: 5,
          notes: 'Crucial reading on replication, partitioning, and distributed consensus.'
        },
        {
          title: 'The Pragmatic Programmer',
          author: 'Andrew Hunt & David Thomas',
          coverUrl: 'https://covers.openlibrary.org/b/id/10543666-M.jpg',
          openLibraryKey: '/works/OL18086059W',
          status: 'Completed',
          currentPage: 352,
          totalPages: 352,
          rating: 5,
          notes: 'Timeless principles for software craftsmanship and continuous learning.'
        },
        {
          title: 'Clean Architecture',
          author: 'Robert C. Martin',
          coverUrl: 'https://covers.openlibrary.org/b/id/8297607-M.jpg',
          openLibraryKey: '/works/OL19504443W',
          status: 'Want to Read',
          currentPage: 0,
          totalPages: 432,
          rating: 0,
          notes: 'Next in queue for learning clean boundary separation and dependency inversion.'
        }
      ]);
      console.log('✅ Seeded 3 default books.');
    }
  } catch (err) {
    console.error('Warning: could not seed sample books:', err.message);
  }
}

// Connect to Database with In-Memory fallback
async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (uri) {
    try {
      console.log('🔄 Connecting to MongoDB at URI specified in environment...');
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
      console.log('✅ Connected to MongoDB via MONGO_URI.');
      await seedDefaultBooksIfEmpty();
      return;
    } catch (err) {
      console.warn(`⚠️ Failed to connect to MONGO_URI (${err.message}). Falling back to in-memory MongoDB...`);
    }
  }

  // Fallback to in-memory MongoDB
  try {
    console.log('🚀 Initializing in-memory MongoDB server (mongodb-memory-server)...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    const memoryUri = mongod.getUri();
    await mongoose.connect(memoryUri);
    console.log(`✅ Connected to In-Memory MongoDB (${memoryUri}). Zero external dependencies needed!`);
    await seedDefaultBooksIfEmpty();
  } catch (err) {
    console.error('❌ Failed to start in-memory database:', err);
    process.exit(1);
  }
}

// Start Server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`📡 DevShelf Backend listening on http://localhost:${PORT}`);
  });
});

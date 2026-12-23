import express from 'express';
import { readFile, writeFile } from 'node:fs/promises';

const app = express();
const PORT = 3000;
const dbFile = new URL('./db.json', import.meta.url);

app.use(express.json());

// Get all posts
app.get('/api/posts', async (req, res) => {
  const db = await readDb();

  res.json(db.posts);
});

// Read database
async function readDb() {
  const data = await readFile(dbFile, 'utf8');
  return JSON.parse(data);
}

// Write database
async function writeDb(db) {
  await writeFile(dbFile, JSON.stringify(db, null, 2), 'utf8');
}

// Queue for sequential database updates
let writeQueue = Promise.resolve();

function updateDb(updateFunction) {
  const operation = writeQueue.then(async () => {
    const db = await readDb();
    const result = updateFunction(db);

    if (result.changed) {
      await writeDb(db);
    }

    return result;
  });

  writeQueue = operation.catch(() => {});

  return operation;
}

// Get a single post by ID
app.get('/api/posts/:id', async (req, res) => {
  const id = Number(req.params.id);
  const db = await readDb();

  const post = db.posts.find(post => post.id === id);

  if (!post) {
    return res.status(404).json({
      message: 'Post not found',
    });
  }

  res.json(post);
});

// Like a post
app.post('/api/posts/:id/like', async (req, res) => {
  const id = Number(req.params.id);

  const result = await updateDb(db => {
    const post = db.posts.find(post => post.id === id);

    if (!post) {
      return {
        changed: false,
        post: null,
      };
    }

    if (post.isLiked) {
      return {
        changed: false,
        post,
      };
    }

    post.likesCount += 1;
    post.isLiked = true;

    return {
      changed: true,
      post,
    };
  });

  if (!result.post) {
    return res.status(404).json({
      message: 'Post not found',
    });
  }

  res.json(result.post);
});

// Unlike a post
app.delete('/api/posts/:id/like', async (req, res) => {
  const id = Number(req.params.id);

  const result = await updateDb(db => {
    const post = db.posts.find(post => post.id === id);

    if (!post) {
      return {
        changed: false,
        post: null,
      };
    }

    if (!post.isLiked) {
      return {
        changed: false,
        post,
      };
    }

    post.likesCount = Math.max(0, post.likesCount - 1);
    post.isLiked = false;

    return {
      changed: true,
      post,
    };
  });

  if (!result.post) {
    return res.status(404).json({
      message: 'Post not found',
    });
  }

  res.json(result.post);
});

// Start server
app.listen(PORT, '127.0.0.1', () => {
  console.log(`API running at http://127.0.0.1:${PORT}/api/posts`);
});
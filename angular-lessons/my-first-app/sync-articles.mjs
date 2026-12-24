import { notes } from './src/app/features/blog/articles/studio-notes.ts';
import { readFile, writeFile } from 'node:fs/promises';

import { ANGULAR_SIGNALS_ARTICLE } from './src/app/features/blog/articles/angular-signals.ts';

// Database location
const dbFile = new URL('./db.json', import.meta.url);

// Article content by ID
const articles = new Map([
  [1, ANGULAR_SIGNALS_ARTICLE],
  ...Object.entries(notes).map(([id, blocks]) => [Number(id), blocks]),
]);

// Read database
const data = await readFile(dbFile, 'utf8');
const db = JSON.parse(data);

// Update article content
for (const [id, blocks] of articles) {
  const post = db.posts.find((post) => post.id === id);

  if (!post) {
    throw new Error(`Article ${id} not found`);
  }

  post.blocks = blocks;

  console.log(`Updated: ${post.title}`);
}

// Save database
await writeFile(dbFile, JSON.stringify(db, null, 2) + '\n', 'utf8');

console.log('Article content synchronized successfully.');

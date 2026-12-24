import { parseBlocks, postRequest, Store, User } from './domain';
const a: User = { id: 'a', name: 'Jane', role: 'author', email: 'j@example.org' };
const b = { ...a, id: 'b' };
function setup() {
  const db: Store = { users: [], posts: [], likes: {}, nextId: 7 };
  postRequest(db, a, 'POST', '/api/posts', {
    title: 'Hello',
    excerpt: 'Hello there',
    content: 'Text goes here.',
    category: 'Studio',
    authorId: 'b',
    imageUrl: 'evergreen/art/post0.webp',
  });
  return db;
}
it('assigns the authenticated author and checks ownership', () => {
  const db = setup();
  expect(db.posts[0].authorId).toBe('a');
  expect(() => postRequest(db, b, 'DELETE', '/api/posts/7', {})).toThrow();
  expect(() => postRequest(db, undefined, 'PUT', '/api/posts/7', {})).toThrow();
  expect(db.posts.length).toBe(1);
});
it('likes are unique per user', () => {
  const db = setup();
  for (const u of [a, a, b]) postRequest(db, u, 'POST', '/api/posts/7/like', {});
  expect(db.likes[7]).toEqual(['a', 'b']);
  postRequest(db, b, 'DELETE', '/api/posts/7/like', {});
  expect(db.likes[7]).toEqual(['a']);
});
it('preserves blank lines inside code', () => {
  expect(parseBlocks('## Title\n\n```CSS\np {}\n\na {}\n```').map((b) => b.type)).toEqual([
    'heading',
    'code',
  ]);
});
it('allows admin moderation without editing or deleting editorial posts', () => {
  const db = setup();
  const admin: User = { ...b, role: 'admin' };
  expect(() => postRequest(db, admin, 'PUT', '/api/posts/7', {})).toThrow(/author/);
  db.posts.push({ ...db.posts[0], id: 1, authorId: undefined });
  expect(() => postRequest(db, admin, 'DELETE', '/api/posts/1', {})).toThrow();
  postRequest(db, admin, 'DELETE', '/api/posts/7', {});
  expect(db.posts.map((p) => p.id)).toEqual([1]);
});

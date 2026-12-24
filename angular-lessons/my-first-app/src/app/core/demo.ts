import { MOCK_POSTS } from '../features/blog/mock-posts';
import { Store, credentials, digest, text, fail, identity, postRequest } from './domain';

// This database belongs only to the browser. No request leaves the Pages demo.
export async function demoRequest(method: string, path: string, body: any) {
  const key = 'evergreen-demo-v1';
  const db: Store & { active?: string } = JSON.parse(localStorage.getItem(key) || 'null') ?? {
    users: [],
    likes: {},
    posts: [],
    nextId: 7,
  };
  db.posts = [
    ...MOCK_POSTS.map((p) => ({ ...p, date: p.date.toISOString() })),
    ...db.posts.filter((p) => p.authorId),
  ];
  let user = db.users.find((u) => u.id === db.active);
  let result: unknown;
  if (path === '/api/email-availability') {
    const email = credentials(body);
    return { available: !db.users.some((u) => u.email === email) };
  }
  if (path === '/api/logout') {
    delete db.active;
  } else if (path.startsWith('/api/posts')) result = postRequest(db, user, method, path, body);
  else {
    if (path === '/api/login' || path === '/api/signup') {
      const email = credentials(body);
      user = db.users.find((u) => u.email === email);
      const data = await digest(body.password, user?.salt);
      if (path === '/api/signup') {
        if (user) fail(409, 'Email already registered.');
        user = {
          id: crypto.randomUUID(),
          email,
          name: text(body.name, 2, 60, 'Name'),
          role: 'author',
          ...data,
        };
        db.users.push(user);
      } else if (!user || user.hash !== data.hash) fail(401, 'Incorrect email or password.');
      db.active = user.id;
    } else if (path !== '/api/refresh') {
      if (!user) fail(401, 'Please log in.');
      if (path === '/api/demo-role') {
        user.role = user.role === 'admin' ? 'author' : 'admin';
      } else if (path === '/api/profile') {
        user.name = text(body.name, 2, 60, 'Name');
        for (const p of db.posts) if (p.authorId === user.id) p.author = user.name;
      } else if (path === '/api/password') {
        if ((await digest(body.current, user.salt)).hash !== user.hash)
          fail(400, 'Current password is incorrect.');
        Object.assign(user, await digest(body.password));
      } else fail(404, 'Unknown operation');
    }
    result = user ? { user: identity(user), token: 'demo' } : null;
  }
  if (method !== 'GET' && path !== '/api/refresh') {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ ...db, posts: db.posts.filter((p) => p.authorId) }),
      );
    } catch {
      fail(507, 'Browser storage full. Try a smaller image.');
    }
  }
  return result ?? null;
}

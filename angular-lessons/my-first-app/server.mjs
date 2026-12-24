import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { digest, identity, fail, credentials, text, postRequest } from './src/app/core/domain.ts';

const app = express(),
  port = Number(process.env.PORT || 3000);
const dir = process.env.EVERGREEN_DATA || join(homedir(), '.evergreen-studio');
mkdirSync(dir, { recursive: true, mode: 0o700 });
const file = join(dir, 'private.json');
const seed = JSON.parse(readFileSync(new URL('./db.json', import.meta.url), 'utf8')).posts;
const db = existsSync(file)
  ? JSON.parse(readFileSync(file, 'utf8'))
  : {
      users: [],
      posts: [],
      likes: {},
      sessions: [],
      nextId: 7,
      secret: randomBytes(48).toString('hex'),
    };
db.posts = [...seed, ...db.posts.filter((p) => p.authorId)];
function save() {
  writeFileSync(file + '.tmp', JSON.stringify(db), { mode: 0o600 });
  renameSync(file + '.tmp', file);
}
if (process.argv[2] === '--role') {
  const email = process.argv[3]?.trim().toLowerCase(),
    role = process.argv[4];
  const user = db.users.find((u) => u.email === email);
  if (!user || !['admin', 'author'].includes(role))
    throw Error('Use an existing account email and admin or author.');
  user.role = role;
  db.sessions = db.sessions.filter((s) => s.uid !== user.id);
  save();
  console.log('Role updated. Sign in again.');
  process.exit(0);
}
save();
const cookie = {
  httpOnly: true,
  sameSite: 'strict',
  path: '/api',
  secure: process.env.SECURE_COOKIE === '1',
};
const hash = (v) => createHash('sha256').update(v).digest('hex');
const ttl = 7 * 24 * 3600 * 1000;
function session(req) {
  const key = hash(req.cookies.egSession || '');
  return db.sessions.find((s) => s.key === key && s.expires > Date.now());
}
function sign(res, user, s) {
  const token = jwt.sign({ sub: user.id, role: user.role, name: user.name, sid: s.id }, db.secret, {
    algorithm: 'HS256',
    expiresIn: '15m',
  });
  res.json({ user: identity(user), token });
}
function start(req, res, user) {
  const raw = randomBytes(32).toString('hex');
  const s = { key: hash(raw), id: crypto.randomUUID(), uid: user.id, expires: Date.now() + ttl };
  const previous = session(req);
  db.sessions = db.sessions.filter((v) => v !== previous && v.expires > Date.now());
  db.sessions.push(s);
  save();
  res.cookie('egSession', raw, { ...cookie, maxAge: ttl });
  sign(res, user, s);
}
function current(req) {
  return db.users.find((u) => u.id === session(req)?.uid);
}
function valid(user, data) {
  return !!user && timingSafeEqual(Buffer.from(user.hash), Buffer.from(data.hash));
}
app.disable('x-powered-by');
app.use(
  '/api',
  cookieParser(),
  (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (req.method !== 'GET' && req.get('X-Evergreen') !== '1')
      fail(403, 'Missing application header.');
    next();
  },
  express.json({ limit: '1mb' }),
);
app.use(
  ['/api/login', '/api/signup', '/api/password'],
  rateLimit({
    windowMs: 60000,
    limit: 15,
    message: { message: 'Please try again in one minute.' },
  }),
);
app.post('/api/email-availability', rateLimit({ windowMs: 60000, limit: 30 }), (req, res) => {
  const email = credentials(req.body ?? {});
  res.json({ available: !db.users.some((u) => u.email === email) });
});
app.post(['/api/signup', '/api/login'], async (req, res) => {
  const body = req.body ?? {},
    email = credentials(body);
  const existing = db.users.find((u) => u.email === email);
  const data = await digest(body.password, existing?.salt);
  if (req.path === '/api/login') {
    if (!valid(existing, data)) fail(401, 'Incorrect email or password.');
    return start(req, res, existing);
  }
  if (db.users.some((u) => u.email === email)) fail(409, 'Email already registered.');
  const user = {
    id: crypto.randomUUID(),
    role: 'author',
    email,
    name: text(body.name, 2, 60, 'Name'),
    ...data,
  };
  db.users.push(user);
  start(req, res, user);
});
app.post('/api/refresh', (req, res) => {
  const user = current(req);
  if (!user) return res.json(null);
  sign(res, user, session(req));
});
app.post('/api/logout', (req, res) => {
  const s = session(req);
  db.sessions = db.sessions.filter((v) => v !== s);
  save();
  res.clearCookie('egSession', cookie).json({ ok: true });
});
app.use('/api', (req, res, next) => {
  const user = current(req);
  if (req.headers.authorization) {
    let claims;
    try {
      claims = jwt.verify(req.headers.authorization.replace(/^Bearer /, ''), db.secret, {
        algorithms: ['HS256'],
      });
    } catch {
      fail(401, 'Session expired.');
    }
    if (!user || claims.sub !== user.id || claims.sid !== session(req).id)
      fail(401, 'Session expired.');
    res.locals.user = user;
  }
  if (!res.locals.user && req.method !== 'GET') fail(401, 'Log in first.');
  next();
});
app.patch('/api/profile', (req, res) => {
  const user = res.locals.user;
  user.name = text(req.body?.name, 2, 60, 'Name');
  for (const p of db.posts) if (p.authorId === user.id) p.author = user.name;
  save();
  sign(res, user, session(req));
});
app.patch('/api/password', async (req, res) => {
  const user = res.locals.user,
    salt = user.salt;
  if (!valid(user, await digest(req.body?.current, salt)))
    fail(400, 'Current password is incorrect.');
  const data = await digest(req.body.password);
  if (user.salt !== salt || !session(req)) fail(401, 'Log in again.');
  Object.assign(user, data);
  db.sessions = db.sessions.filter((s) => s.uid !== user.id);
  start(req, res, user);
});

const covers = join(dir, 'covers');
mkdirSync(covers, { recursive: true, mode: 0o700 });
app.post(
  '/api/posts/upload-cover',
  rateLimit({ windowMs: 60000, limit: 12 }),
  express.raw({ type: 'multipart/form-data', limit: '860kb' }),
  async (req, res) => {
    if (!Buffer.isBuffer(req.body)) fail(400, 'Choose a file.');
    const form = await new Response(req.body, {
      headers: { 'Content-Type': req.get('content-type') },
    })
      .formData()
      .catch(() => fail(400, 'Invalid upload.'));
    const file = form.get('cover');
    if (!(file instanceof File) || file.type !== 'image/webp' || file.size > 640000)
      fail(400, 'Choose a smaller WebP cover.');
    const bytes = Buffer.from(await file.arrayBuffer());
    if (
      bytes.length < 30 ||
      bytes.toString('ascii', 0, 4) !== 'RIFF' ||
      bytes.toString('ascii', 8, 12) !== 'WEBP' ||
      bytes.readUInt32LE(4) !== bytes.length - 8
    )
      fail(400, 'Invalid image.');
    const filename = crypto.randomUUID() + '.webp';
    writeFileSync(join(covers, filename), bytes, { flag: 'wx', mode: 0o600 });
    res.json({ imageUrl: '/api/covers/' + filename });
  },
);
app.get('/api/covers/:filename', (req, res) => {
  if (!/^[a-f0-9-]{36}\.webp$/.test(req.params.filename)) fail(404, 'Missing cover.');
  res
    .set('X-Content-Type-Options', 'nosniff')
    .type('image/webp')
    .sendFile(join(covers, req.params.filename), { dotfiles: 'allow' });
});
app.use('/api/posts', (req, res) => {
  if (
    req.body?.imageUrl?.startsWith?.('/api/covers/') &&
    (!/^\/api\/covers\/[a-f0-9-]{36}\.webp$/.test(req.body.imageUrl) ||
      !existsSync(join(covers, req.body.imageUrl.slice(12))))
  )
    fail(400, 'Cover not found.');

  const result = postRequest(
    db,
    res.locals.user,
    req.method,
    req.originalUrl.split('?')[0],
    req.body ?? {},
  );
  if (req.method !== 'GET') save();
  res.json(result);
});
app.use('/api', (req, res) => res.status(404).json({ message: 'Unknown endpoint' }));
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({
    message: status === 500 ? 'Server error' : status === 413 ? 'Image too large' : err.message,
  });
});
const root = fileURLToPath(new URL('./dist/my-first-app/browser/', import.meta.url));
app.get(['/', '/index.html'], (req, res) => {
  if (!existsSync(join(root, 'index.html')))
    return res.send('API online. Start Angular on port 4200.');
  res.send(
    readFileSync(join(root, 'index.html'), 'utf8').replace(
      /<base href="[^"]*">/,
      '<base href="/"><meta name="evergreen-api" content="enabled">',
    ),
  );
});
app.use(express.static(root));
app.listen(port, process.env.HOST || '127.0.0.1', () =>
  console.log('Evergreen API on port ' + port),
);

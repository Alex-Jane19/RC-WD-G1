// Shared by Express (Node's TypeScript stripping) and the offline Pages demo.
import type { PostDto } from '../features/blog/post';
export type User = { id: string; name: string; email: string; role: 'author' | 'admin' };
type Account = User & { hash: string; salt: string };
export interface Store {
  users: Account[];
  posts: PostDto[];
  likes: Record<number, string[]>;
  nextId: number;
}
export function fail(status: number, message: string): never {
  throw Object.assign(new Error(message), { status });
}
export function text(value: unknown, min: number, max: number, label: string) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max)
    fail(400, label + ' must contain ' + min + '–' + max + ' characters.');
  return value.trim();
}
export function identity({ id, name, email, role }: User): User {
  return { id, name, email, role };
}
export function credentials(body: any) {
  const email = text(body.email, 5, 254, 'Email').toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400, 'Enter a valid email.');
  return email;
}
export async function digest(password: string, salt: string = crypto.randomUUID()) {
  if (
    typeof password !== 'string' ||
    password.length < 8 ||
    password.length > 128 ||
    !password.trim()
  )
    fail(400, 'Use 8–128 characters for your password.');
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bytes = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations: 600000, hash: 'SHA-256' },
    key,
    256,
  );
  return {
    salt,
    hash: Array.from(new Uint8Array(bytes), (n) => n.toString(16).padStart(2, '0')).join(''),
  };
}
export function postRequest(
  db: Store,
  user: User | undefined,
  method: string,
  path: string,
  body: any,
) {
  const match = /^\/api\/posts(?:\/(\d+)(\/like)?)?$/.exec(path);
  if (!match) fail(404, 'Page not found');
  const id = Number(match[1]);
  const post = db.posts.find((p) => p.id === id);
  const present = (p: PostDto) => {
    const likes = db.likes[p.id] ?? [];
    return { ...p, likesCount: likes.length, isLiked: !!user && likes.includes(user.id) };
  };
  if (match[1] && !post) fail(404, 'Article not found');
  if (method === 'GET' && !match[2]) return post ? present(post) : db.posts.map(present);
  if (!user) fail(401, 'Please log in.');
  if (post && match[2]) {
    if (!['POST', 'DELETE'].includes(method)) fail(405, 'Invalid method');
    const ids = new Set(db.likes[id] ?? []);
    if (method === 'POST') ids.add(user.id);
    else ids.delete(user.id);
    db.likes[id] = [...ids];
    return present(post);
  }
  if (
    post &&
    (!post.authorId ||
      (post.authorId !== user.id && !(method === 'DELETE' && user.role === 'admin')))
  )
    fail(403, 'Only the author can change this article.');
  if (post && method === 'DELETE') {
    db.posts = db.posts.filter((p) => p.id !== id);
    delete db.likes[id];
    return { ok: true };
  }
  if (method !== (post ? 'PUT' : 'POST')) fail(405, 'Invalid method');
  const title = text(body.title, 3, 120, 'Title'),
    excerpt = text(body.excerpt, 5, 350, 'Excerpt'),
    content = text(body.content, 10, 40000, 'Content');
  const category = text(body.category, 1, 30, 'Category');
  if (!['Development', 'Design', 'Studio'].includes(category)) fail(400, 'Choose a category.');
  const imageUrl = text(body.imageUrl, 1, 850000, 'Image');
  if (
    !/^evergreen\/art\/post[0-5]\.webp$/.test(imageUrl) &&
    !/^\/api\/covers\/[a-f0-9-]{36}\.webp$/.test(imageUrl) &&
    !/^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+=*$/.test(imageUrl)
  )
    fail(400, 'Choose a valid cover.');
  if (user.role !== 'author' && user.role !== 'admin') fail(403, 'Author access required.');
  const article: PostDto = {
    id: post?.id ?? db.nextId++,
    title,
    excerpt,
    content,
    category,
    imageUrl,
    coverUrl: post?.imageUrl === imageUrl ? post.coverUrl : imageUrl,
    authorId: post?.authorId ?? user.id,
    author: post?.author ?? user.name,
    date: post?.date ?? new Date().toISOString(),
    likesCount: 0,
    isLiked: false,
    blocks: parseBlocks(content),
  };
  if (post) Object.assign(post, article);
  else db.posts.unshift(article);
  return present(article);
}

export function parseBlocks(content: string): NonNullable<PostDto['blocks']> {
  return (
    content.match(
      /^```(?:TypeScript|JavaScript|HTML|CSS|JSON)\n[\s\S]*?^```[ \t]*$|[^\n]+(?:\n(?!\s*\n)[^\n]+)*/gm,
    ) ?? []
  ).map((line) => {
    const s = line.trim();
    if (s.startsWith('## ')) return { type: 'heading', text: s.slice(3) };
    if (s.startsWith('> ')) return { type: 'quote', text: s.slice(2) };
    if (s.startsWith('! ')) return { type: 'tip', text: s.slice(2) };
    const code = /^```(TypeScript|JavaScript|HTML|CSS|JSON)\n([\s\S]+)\n```$/.exec(s);
    if (code)
      return {
        type: 'code',
        language: code[1] as import('../features/blog/post').CodeLanguage,
        code: code[2],
      };
    return { type: 'paragraph', text: s };
  });
}

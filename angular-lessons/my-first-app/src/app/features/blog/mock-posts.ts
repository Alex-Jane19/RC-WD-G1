import { notes } from './articles/studio-notes';
import type { Post } from './post';
import { ANGULAR_SIGNALS_ARTICLE } from './articles/angular-signals';

export const MOCK_POSTS: Post[] = [
  {
    id: 1,
    title: 'A practical guide to Angular signals',
    excerpt: 'How does a like count stay in sync with the screen?',
    category: 'Development',
    content:
      'Start with a signal that holds the number of likes. Read it in the template with likes(). When the reader clicks the heart, call likes.update(count => count + 1). Angular tracks the read and refreshes the displayed number.',
    blocks: ANGULAR_SIGNALS_ARTICLE,
    date: new Date('2026-12-20'),
    imageUrl: 'evergreen/art/post0.webp',
    coverUrl: 'evergreen/art/covers/1.webp',
    author: 'Evergreen Studio',
    likesCount: 0,
    isLiked: false,
  },

  {
    id: 2,
    blocks: notes[2],
    title: 'Choosing type for the web',
    excerpt: 'A heading and a form label have different jobs.',
    category: 'Design',
    content:
      'Our headings use Source Serif 4. Its broad letters set a relaxed pace. For short labels and controls we use Roboto. Compare both at a small screen width before settling on a size.',
    date: new Date('2026-12-17'),
    imageUrl: 'evergreen/art/post1.webp',
    coverUrl: 'evergreen/art/covers/2.webp',
    author: 'Evergreen Studio',
    likesCount: 0,
    isLiked: false,
  },

  {
    id: 3,
    blocks: notes[3],
    title: 'Inside Evergreen Studio',
    excerpt: 'A closer look at our creative workspace and daily routine.',
    category: 'Studio',
    content:
      'At Evergreen Studio, we believe that great digital experiences begin with a thoughtful environment. Our team combines creativity, technical expertise and a shared passion for building accessible websites.',
    date: new Date('2026-12-14'),
    imageUrl: 'evergreen/art/post2.webp',
    coverUrl: 'evergreen/art/covers/3.webp',
    author: 'Evergreen Studio',
    likesCount: 0,
    isLiked: false,
  },

  {
    id: 4,
    blocks: notes[4],
    title: 'Building reusable components',
    excerpt: 'How to make Angular components flexible and reusable.',
    category: 'Development',
    content:
      'Reusable components are one of the foundations of Angular applications. By separating responsibilities and using inputs and outputs, we can create components that work across multiple pages without duplicating code.',
    date: new Date('2026-12-11'),
    imageUrl: 'evergreen/art/post3.webp',
    coverUrl: 'evergreen/art/covers/4.webp',
    author: 'Evergreen Studio',
    likesCount: 0,
    isLiked: false,
  },

  {
    id: 5,
    blocks: notes[5],
    title: 'A palette inspired by nature',
    excerpt: 'How natural colors shape our visual identity.',
    category: 'Design',
    content:
      'Our visual identity takes inspiration from evergreen forests, mountain landscapes and warm sunlight. CSS custom properties help us maintain a consistent color palette throughout the application.',
    date: new Date('2026-12-08'),
    imageUrl: 'evergreen/art/post4.webp',
    coverUrl: 'evergreen/art/covers/5.webp',
    author: 'Evergreen Studio',
    likesCount: 0,
    isLiked: false,
  },

  {
    id: 6,
    blocks: notes[6],
    title: 'How we work together',
    excerpt: 'The importance of collaboration in web development.',
    category: 'Studio',
    content:
      'Collaboration starts with a shared understanding of the project. TypeScript interfaces help developers agree on data structures, while Angular services provide a common way to access and manage application data.',
    date: new Date('2026-12-05'),
    imageUrl: 'evergreen/art/post5.webp',
    coverUrl: 'evergreen/art/covers/6.webp',
    author: 'Evergreen Studio',
    likesCount: 0,
    isLiked: false,
  },
];

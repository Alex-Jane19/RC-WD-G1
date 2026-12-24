// Supported programming languages
export type CodeLanguage =
  | 'TypeScript'
  | 'JavaScript'
  | 'HTML'
  | 'CSS'
  | 'JSON';

// Article content blocks
export type ArticleBlock =
  | {
      type: 'paragraph';
      text: string;
    }
  | {
      type: 'heading';
      text: string;
    }
  | {
      type: 'code';
      language: CodeLanguage;
      code: string;
    }
  | {
      type: 'tip';
      text: string;
    }
  | {
      type: 'quote';
      text: string;
    };

// Blog post model
export interface Post {
  authorId?: string;
  id: number;
  title: string;
  excerpt: string;
  category: string;
  content: string;
  blocks?: ArticleBlock[];
  date: Date;
  imageUrl: string;
  coverUrl?: string;
  author: string;
  likesCount: number;
  isLiked: boolean;
}

// API response model
export type PostDto = Omit<Post, 'date'> & {
  date: string;
};
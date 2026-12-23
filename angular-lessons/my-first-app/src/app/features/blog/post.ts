export interface Post {
  id: number;
  title: string;
  excerpt: string;
  category: string;
  content: string;
  date: Date;
  imageUrl: string;
  coverUrl?: string;
  author: string;
  likesCount: number;
  isLiked: boolean;
}

export type PostDto = Omit<Post, 'date'> & {
  date: string;
};
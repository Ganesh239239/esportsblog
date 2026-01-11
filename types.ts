export enum Category {
  FPS = 'FPS',
  MOBA = 'MOBA',
  BATTLE_ROYALE = 'Battle Royale',
  STRATEGY = 'Strategy',
  GENERAL = 'General'
}

export interface Author {
  name: string;
  avatar: string;
  role: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string; // Markdown supported
  coverImage: string;
  category: Category;
  author: Author;
  date: string;
  readTime: string;
  // Added optional game property to support new post creation
  game?: string;
}

export interface AIStrategyRequest {
  game: string;
  rank: string;
  query: string;
}
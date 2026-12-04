export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Post {
  id: number;
  user_id: number;
  title: string;
  slug: string;
  content: string;
  created_at?: string;
  updated_at?: string;
  user?: User;
}

export interface PaginatedPosts {
  data: Post[];
  current_page: number;
  last_page: number;
  total?: number;
}
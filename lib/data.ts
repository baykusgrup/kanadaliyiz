import itemsRaw from '../src/data/items.json';
import categoriesRaw from '../src/data/categories.json';
import tagsRaw from '../src/data/tags.json';
import commentsRaw from '../src/data/comments.json';

export interface Term { slug: string; name: string }
export interface Category extends Term { count: number }
export interface Item {
  id: number;
  slug: string;
  type: 'post' | 'page';
  title: string;
  date: string;
  author: string;
  excerpt: string;
  image: string | null;
  views: number;
  categories: Term[];
  tags: Term[];
  content: string;
  commentCount: number;
}
export interface CommentData { author: string; date: string; content: string }

export const ITEMS = itemsRaw as Item[];
export const CATEGORIES = categoriesRaw as Category[];
export const TAGS = tagsRaw as (Term & { count: number })[];
export const COMMENTS = commentsRaw as Record<string, CommentData[]>;

export const POSTS = ITEMS.filter((i) => i.type === 'post');
export const PAGES = ITEMS.filter((i) => i.type === 'page');

const bySlug = new Map(ITEMS.map((i) => [i.slug, i]));
export const getItem = (slug: string) => bySlug.get(slug);

export const postsByCategory = (slug: string) =>
  POSTS.filter((p) => p.categories.some((c) => c.slug === slug));

export const postsByTag = (slug: string) => POSTS.filter((p) => p.tags.some((t) => t.slug === slug));

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const tagBySlug = (slug: string) => TAGS.find((t) => t.slug === slug);

export const commentsFor = (id: number): CommentData[] => COMMENTS[String(id)] ?? [];

export const popularPosts = (n = 5) => [...POSTS].sort((a, b) => b.views - a.views).slice(0, n);

export const relatedPosts = (item: Item, n = 4) =>
  POSTS.filter((p) => p.id !== item.id && p.categories.some((c) => item.categories.some((oc) => oc.slug === c.slug)))
    .slice(0, n);

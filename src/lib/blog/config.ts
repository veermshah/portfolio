export const BLOG_HOST = 'blog.veermickey.com';
export const BLOG_ORIGIN = `https://${BLOG_HOST}`;
export const BLOG_TITLE = 'Blog | Veer Mickey Shah';
export const BLOG_DESCRIPTION = 'Veer Mickey Shah writes about the software he builds: hackathon projects, AI agents, compilers and developer tools.';
export const ADMIN_EMAIL = 'veermickey@gmail.com';
export const IMAGE_BUCKET = 'post-images';

/** On blog.veermickey.com pages live at the root; on any other host (local dev, previews) under /blog. */
export const blogBase = (hostname: string) => (hostname === BLOG_HOST ? '' : '/blog');

/** Paths the blog itself uses; posts can't take these slugs (also enforced in SQL). */
export const RESERVED_SLUGS = ['admin', 'blog', 'tags', 'books', 'travel'];

/** Sections are tag-filtered lists with their own indexable page (blog.veermickey.com/books). */
export interface BlogSection { path: string; tag: string; heading: string; description: string; }
export const SECTIONS: BlogSection[] = [
  { path: 'books', tag: 'books', heading: 'Books', description: 'Notes on books Veer Mickey Shah has read: what each is about, what stuck, and how it connects to the rest.' },
  { path: 'travel', tag: 'travel', heading: 'Travel', description: 'Travel writing by Veer Mickey Shah: places, routes and what they were like.' },
];

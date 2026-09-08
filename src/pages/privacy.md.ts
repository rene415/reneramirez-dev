import type { APIRoute } from 'astro';
import { privacy } from '../data/pages';
import { pageToMarkdown } from '../lib/markdown';

export const GET: APIRoute = () =>
  new Response(pageToMarkdown(privacy), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });

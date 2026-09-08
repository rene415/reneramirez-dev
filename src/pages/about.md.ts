import type { APIRoute } from 'astro';
import { about } from '../data/pages';
import { pageToMarkdown } from '../lib/markdown';

export const GET: APIRoute = () =>
  new Response(pageToMarkdown(about), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });

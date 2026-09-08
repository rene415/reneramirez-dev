import type { APIRoute } from 'astro';
import { contact } from '../data/pages';
import { pageToMarkdown } from '../lib/markdown';

export const GET: APIRoute = () =>
  new Response(pageToMarkdown(contact), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });

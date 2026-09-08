import type { APIRoute } from 'astro';
import { notFoundMarkdown } from '../lib/markdown';

// Served by Caddy's handle_errors block with a real 404 status when a
// missing path is requested with `Accept: text/markdown`.
export const GET: APIRoute = () =>
  new Response(notFoundMarkdown(), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });

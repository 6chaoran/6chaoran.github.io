import { getPosts } from '../lib/posts';

export async function GET() {
  const entries = (await getPosts()).map(post => ({
    url: post.url,
    title: post.title,
    description: post.description,
    text: post.source.replace(/<style\b[^>]*>[\s\S]*?<\/style>|<script\b[^>]*>[\s\S]*?<\/script>|<[^>]+>/gi, ' '),
  }));
  return Response.json(entries);
}

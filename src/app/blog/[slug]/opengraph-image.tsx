import { profile } from "@/data/profile";
import { getPostBySlug, getPublishedPosts } from "@/lib/content";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = `Article by ${profile.name}, ${profile.title}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return getPublishedPosts().map((post) => ({ slug: post.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  return renderOgImage({
    eyebrow: post ? `${post.category} · ${post.readingTime} min read` : "Blog",
    title: post?.title ?? "Blog",
    tags: post?.tags.slice(0, 5),
  });
}

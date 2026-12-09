import { profile } from "@/data/profile";
import { getProjectBySlug, getProjects } from "@/lib/projects";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = `Engineering case study by ${profile.name}, ${profile.title}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  return renderOgImage({
    eyebrow: project
      ? `Case study ${project.index} · ${project.discipline}`
      : "Case study",
    title: project?.title ?? "Engineering case study",
    tags: project?.technologies.slice(0, 5),
  });
}

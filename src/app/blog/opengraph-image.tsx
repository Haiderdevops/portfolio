import { profile } from "@/data/profile";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = `Blog by ${profile.name}, ${profile.title}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgImage({
    eyebrow: "Writing",
    title: "Technical writing on infrastructure and platform engineering.",
    tags: ["Kubernetes", "Terraform", "GitOps", "CI/CD", "Observability"],
  });
}

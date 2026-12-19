import { format, parse } from "date-fns";
import type { ProjectRecord } from "@/content/projects";
import { buildSiteUrl, organization } from "@/lib/site";

export const generateProjectStructuredData = (project: ProjectRecord) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: project.title,
  description: project.metaDescription,
  author: { "@type": "Person", name: project.author },
  publisher: organization,
  datePublished: format(parse(project.date, "MMMM d, yyyy", new Date(0)), "yyyy-MM-dd"),
  mainEntityOfPage: buildSiteUrl(`/projects/${project.slug}`),
  articleSection: project.category,
});

export const generateBreadcrumbSchema = (items: Array<{name: string, url: string}>) => {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url
    }))
  };
};

export const generateSEOKeywords = (project: ProjectRecord) => {
  const baseKeywords = `${project.category} Belize, children charity ${project.category}, Belize Kids ${project.category}`;
  const projectSpecific = project.highlights.join(", ");
  return `${baseKeywords}, ${projectSpecific}`;
};

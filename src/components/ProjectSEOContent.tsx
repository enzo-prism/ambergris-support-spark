import React from "react";

// Trusted HTML from the local project catalog. Article metadata lives in ProjectDetail.
const ProjectSEOContent: React.FC<{ content: string }> = ({ content }) => (
  <article
    className="prose prose-lg max-w-none content-sections space-y-6"
    dangerouslySetInnerHTML={{ __html: content }}
  />
);

export default ProjectSEOContent;

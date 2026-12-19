export const SITE_NAME = "Belize Kids";
export const SITE_ORIGIN = "https://www.belizekids.org";
export const SITE_DESCRIPTION =
  "Belize Kids supports children in Belize with scholarships, school supplies and eye care. Explore San Pedro school projects and find vision clinic updates.";
export const SITE_OG_IMAGE =
  "/lovable-uploads/6ef870a1-f17b-4286-b5a3-24f461ec46de.png";

export const buildSiteUrl = (path = "/") => new URL(path, SITE_ORIGIN).toString();
export const SITE_OG_IMAGE_URL = buildSiteUrl(SITE_OG_IMAGE);

export const organization = {
  "@type": "NGO",
  "@id": buildSiteUrl("/#organization"),
  name: SITE_NAME,
  url: buildSiteUrl(),
  logo: buildSiteUrl("/lovable-uploads/cc1bb947-c2e0-4bd5-8ffc-d1667dfb614e.png"),
  areaServed: { "@type": "Country", name: "Belize" },
};

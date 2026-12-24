import React, { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Calendar, User, ArrowLeft, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import ProjectDetailGallery from "@/components/ProjectDetailGallery";
import ProjectInternalLinks from "@/components/ProjectInternalLinks";
import ProjectSEOContent from "@/components/ProjectSEOContent";
import SEOBreadcrumbs from "@/components/SEOBreadcrumbs";
import { projectCategoryConfig, projects, getProjectBySlug } from "@/content/projects";
import { generateBreadcrumbSchema, generateProjectStructuredData } from "@/utils/seo";
import { buildSiteUrl, SITE_NAME, SITE_OG_IMAGE_URL } from "@/lib/site";
import {
  trackDonateClick,
  trackInvestmentClick,
  trackProjectReferenceClick,
  trackProjectView,
} from "@/lib/analytics";
import NotFound from "@/pages/NotFound";

const ProjectDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const project = getProjectBySlug(slug);

  useEffect(() => {
    if (project) {
      trackProjectView(project);
    }
  }, [project]);

  if (!project) {
    return <NotFound />;
  }

  const categoryConfig = projectCategoryConfig[project.category];
  const CategoryIcon = categoryConfig.icon;
  const article = generateProjectStructuredData(project);
  const canonical = article.mainEntityOfPage;
  const publishedDate = article.datePublished;
  const pageTitle = `${project.title} | ${SITE_NAME}`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={project.metaDescription} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={project.metaDescription} />
        <meta property="og:url" content={canonical} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={SITE_OG_IMAGE_URL} />
        <meta name="article:published_time" content={publishedDate} />
        <meta name="article:author" content={project.author} />
        <meta name="article:section" content={project.category} />
        <link rel="canonical" href={canonical} />

        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">
          {JSON.stringify(generateBreadcrumbSchema([
            { name: "Home", url: buildSiteUrl() },
            { name: "Projects", url: buildSiteUrl("/projects") },
            { name: project.title, url: canonical },
          ]))}
        </script>
      </Helmet>
      <Navbar />
      
      <header className="bg-belize-light pt-24 pb-8 md:pb-12">
        <div className="container-custom">
          <div className="flex flex-col space-y-4">
            <SEOBreadcrumbs
              items={[
                { name: "Projects", href: "/projects" },
                { name: project.title },
              ]}
            />
            
            <Link to="/projects" className="inline-flex items-center text-belize-green hover:text-belize-coral transition-colors">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to all projects
            </Link>
            
            <div className="flex flex-col md:flex-row gap-6 md:items-center">
              <div className="md:w-3/4">
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-belize-green mb-4 leading-tight">
                  {project?.title}
                </h1>
                
                <div className="flex flex-col sm:flex-row sm:items-center text-gray-600 mb-6 gap-3 sm:gap-6">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-belize-coral" />
                    <time dateTime={publishedDate}>{project.date}</time>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-5 w-5 text-belize-coral" />
                    <span>By {project?.author}</span>
                  </div>
                </div>
              </div>
              
              <div className="hidden md:flex md:w-1/4 justify-center">
                <div className={`${categoryConfig.color} p-6 rounded-full`}>
                  <CategoryIcon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="py-8 md:py-12">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Card className="shadow-md border-t-4 border-t-belize-green overflow-hidden">
                <CardContent className="p-6 md:p-8">
                  {project.category === "healthcare" && (
                    <p className="mb-6 rounded-lg bg-belize-light p-4 text-gray-800">
                      Looking for an eye exam in San Pedro?{" "}
                      <Link to="/doctors" className="font-semibold text-belize-green underline">
                        Check visiting doctor dates and clinic directions
                      </Link>.
                    </p>
                  )}
                  <ProjectSEOContent content={project.content} />
                </CardContent>
              </Card>

              {project.images && project.images.length > 0 && project.slug !== "october-vision-clinic" && (
                <ProjectDetailGallery 
                  images={project.images}
                  title={`${project.title} Gallery`} 
                  description={`View photos from the ${project.title}`} 
                />
              )}

              <div className="mt-8">
                <h2 className="text-xl font-bold mb-4 text-belize-green">Project Highlights</h2>
                <ul className="grid grid-cols-1 gap-3">
                  {project.highlights.map((highlight, index) => (
                    <li key={index} className="flex items-center gap-3 rounded-lg border border-gray-100 bg-white p-4">
                      <div className={`${categoryConfig.color} shrink-0 rounded-md p-1`}>
                        <CategoryIcon className="h-6 w-6 text-white" />
                      </div>
                      <span className="text-sm text-gray-700">
                        {highlight}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {project.references && (
                <div className="mt-8">
                  <h2 className="text-xl font-bold mb-4 text-belize-green">References & Further Reading</h2>
                  <div className="grid grid-cols-1 gap-3">
                    {project.references.map((reference, index) => (
                      <a 
                        key={index} 
                        href={reference.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 bg-white p-4 rounded-lg border border-gray-100 hover:border-belize-blue transition-colors"
                        onClick={() =>
                          trackProjectReferenceClick(
                            project,
                            reference.url,
                            index + 1,
                          )
                        }
                      >
                        <ExternalLink className="h-5 w-5 text-belize-blue shrink-0" />
                        <p className="text-belize-blue">{reference.text}</p>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-1">
              <Card className="shadow-md mb-8">
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold mb-4 text-belize-green">Project Info</h2>
                  <div className="space-y-4">
                    <div className="flex flex-wrap justify-between items-center gap-2 border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                      <span className="text-gray-600">Category:</span>
                      <span className="font-medium capitalize flex items-center">
                        <span className={`${categoryConfig.color} p-1 rounded-md inline-flex mr-2`}>
                          <CategoryIcon className="h-6 w-6 text-white" />
                        </span>
                        {project.category}
                      </span>
                    </div>
                    <div className="flex flex-wrap justify-between items-center gap-2 border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                      <span className="text-gray-600">Date:</span>
                      <span className="font-medium">{project.date}</span>
                    </div>
                    <div className="flex flex-wrap justify-between items-center gap-2 border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                      <span className="text-gray-600">Author:</span>
                      <span className="font-medium">{project.author}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-md">
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold mb-4 text-belize-green">Key Numbers</h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1">
                    {project.keyNumbers.map((number, index) => (
                      <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
                        <p className="text-2xl font-bold text-belize-coral">{number.value}</p>
                        <p className="text-sm text-gray-600">{number.label}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <Separator className="my-10" />
          
          <ProjectInternalLinks 
            currentProject={project}
            allProjects={projects}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10">
            <div>
              <h2 className="text-xl font-bold mb-4 text-belize-green">Help Support Our Work</h2>
              <p className="mb-6 text-gray-700">Your donations help improve children’s lives in Belize through education, healthcare, and environmental programs.</p>
              <Button 
                asChild
                variant="belizeCoral"
                onClick={() => {
                  trackDonateClick("project_detail", "donate_section", {
                    project_slug: project.slug,
                    project_category: project.category,
                  });
                }}
              >
                <Link to="/#donate">Ways to Donate</Link>
              </Button>
            </div>
            
            <div>
              <h2 className="text-xl font-bold mb-4 text-belize-green">Get Involved</h2>
              <p className="mb-6 text-gray-700">Join our mission to create a better future for the children of Belize. Volunteer, donate, or spread the word about our initiatives.</p>
              <Button 
                asChild
                variant="outlineBlue"
                onClick={() => {
                  trackInvestmentClick("project_detail", "monthly_investment", {
                    project_slug: project.slug,
                    project_category: project.category,
                  });
                }}
              >
                <Link to="/monthly-investment">Explore Monthly Giving</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProjectDetail;

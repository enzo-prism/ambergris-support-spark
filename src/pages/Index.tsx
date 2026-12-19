
import React from "react";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import AboutSection from "@/components/AboutSection";
import ProgramsSection from "@/components/ProgramsSection";
import ProjectsPreview from "@/components/ProjectsPreview";
import DonationForm from "@/components/DonationForm";
import ImpactSection from "@/components/ImpactSection";
import TransparencySection from "@/components/TransparencySection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import ClassroomDrive from "@/components/ClassroomDrive";
import { buildSiteUrl, organization, SITE_DESCRIPTION, SITE_OG_IMAGE_URL } from "@/lib/site";

const Index: React.FC = () => {
  return (
    <div className="min-h-screen overflow-x-hidden overflow-fix">
      <Helmet>
        <title>Belize Kids | Education and Eye Care for Children in Belize</title>
        <meta name="description" content={SITE_DESCRIPTION} />
        <meta property="og:title" content="Belize Kids | Education and Eye Care for Children in Belize" />
        <meta property="og:url" content={buildSiteUrl("/")} />
        <meta property="og:description" content={SITE_DESCRIPTION} />
        <meta property="og:image" content={SITE_OG_IMAGE_URL} />
        <meta property="og:type" content="website" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="preload" as="image" href="/belize-kids.webp" />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                ...organization,
                description: SITE_DESCRIPTION,
                founder: ["Don Listwin", "Hilary Valentine"].map(name => ({
                  "@type": "Person", name, url: buildSiteUrl("/leadership"),
                })),
                sameAs: ["https://www.facebook.com/profile.php?id=100064824399858"],
              },
              {
                "@type": "WebSite",
                name: organization.name,
                url: organization.url,
                publisher: { "@id": organization["@id"] },
              },
            ],
          })}
        </script>
        <link rel="canonical" href={buildSiteUrl("/")} />
      </Helmet>
      <Navbar />
      <main className="relative">
        <Hero />
        <AboutSection />
        <ProgramsSection />
        <ClassroomDrive />
        <ProjectsPreview />
        <ImpactSection />
        <DonationForm />
        <TransparencySection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;

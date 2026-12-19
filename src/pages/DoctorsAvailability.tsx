
import React from "react";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import { Calendar } from "lucide-react";
import { Image } from "@/components/ui/image";
import ClinicLocation from "@/components/doctors/ClinicLocation";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buildSiteUrl, organization, SITE_OG_IMAGE_URL } from "@/lib/site";

const description = "Find the Stanford Belize Vision Clinic at the Lions Den in San Pedro, Ambergris Caye. Check for visiting eye doctor dates and ask Belize Kids about the next visit.";

const DoctorsAvailability: React.FC = () => {
  const doctorSchedules: {
    id: number;
    dates: string;
    doctors: string;
    specialties: string;
  }[] = [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>Stanford Belize Vision Clinic | San Pedro Eye Clinic Visits</title>
        <meta name="description" content={description} />
        <meta property="og:title" content="Stanford Belize Vision Clinic | San Pedro Eye Clinic Visits" />
        <meta property="og:url" content={buildSiteUrl("/doctors")} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={SITE_OG_IMAGE_URL} />
        <meta property="og:type" content="website" />
        <link rel="canonical" href={buildSiteUrl("/doctors")} />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Stanford Belize Vision Clinic",
            url: buildSiteUrl("/doctors"),
            publisher: organization,
            mainEntity: {
              "@type": "MedicalClinic",
              "@id": buildSiteUrl("/doctors#clinic"),
              name: "Stanford Belize Vision Clinic",
              address: {
                "@type": "PostalAddress",
                streetAddress: "Second floor, San Pedro Lions Den, Barrier Reef Drive",
                addressLocality: "San Pedro",
                addressCountry: "BZ",
              },
            },
          })}
        </script>
      </Helmet>
      
      <Navbar />
      
      <main className="container-custom pt-24 pb-16 md:pt-28 md:pb-20">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 text-center">
            <h1 className="text-2xl md:text-3xl font-bold text-belize-green mb-2">
              Stanford Belize Vision Clinic
            </h1>
            <p className="text-gray-600 text-sm md:text-base">
              Visiting eye doctors see children and adults in San Pedro, Ambergris Caye, Belize.
              The clinic runs on scheduled visits. Check for confirmed dates before you travel.
            </p>
          </div>

          <div className="mb-12">
            <Card className="mb-8">
              <CardHeader className="pb-2">
                <h2 className="text-xl md:text-2xl font-semibold flex items-center gap-2">
                  <Calendar className="h-5 w-5 shrink-0 text-belize-green" />
                  When is the next eye clinic in San Pedro?
                </h2>
                <CardDescription>
                  Belize Kids posts dates here once the visiting team confirms its schedule.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {doctorSchedules.length > 0 ? (
                    doctorSchedules.map((schedule) => (
                      <Alert key={schedule.id} className="border-belize-green/40 bg-white">
                        <AlertTitle className="text-belize-green">{schedule.dates}</AlertTitle>
                        <AlertDescription className="text-sm text-gray-600">
                          <p className="font-medium text-gray-800">{schedule.doctors}</p>
                          <p>{schedule.specialties}</p>
                        </AlertDescription>
                      </Alert>
                    ))
                  ) : (
                    <Alert className="border-belize-green/20 bg-belize-light/50">
                      <Calendar className="h-4 w-4 text-belize-green" />
                      <AlertTitle className="text-belize-green">No clinic dates posted yet</AlertTitle>
                      <AlertDescription className="text-sm text-gray-600">
                        Check back before making travel plans.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </CardContent>
              <CardFooter className="flex justify-center pt-2 pb-4">
                <p className="text-center text-sm text-gray-600 max-w-md">
                  <Link className="font-semibold text-belize-green underline" to="/#contact">Ask Belize Kids about the next visit</Link>.
                  Include “San Pedro eye clinic” in your inquiry.
                </p>
              </CardFooter>
            </Card>
          </div>

          <div className="text-center mb-4">
            <h2 className="text-lg md:text-xl font-semibold text-belize-green mb-2">
              Where is the clinic?
            </h2>
            <p className="text-gray-600 mb-4">
              The clinic is on the second floor of the San Pedro Lions Den on Barrier Reef Drive,
              next to San Pedro Roman Catholic School in San Pedro, Ambergris Caye, Belize.
            </p>
            <ClinicLocation />
          </div>

          <section className="mb-8 text-gray-700">
            <h2 className="mb-2 text-xl font-semibold text-belize-green">What eye care has the clinic provided?</h2>
            <p>
              Past visits have included free eye screenings for children and subsidized glasses for families.
              Ask about services and fees for the next visit. Belize Kids works with Stanford Medicine,
              the Belize Council for the Visually Impaired and the San Pedro Lions Club.
            </p>
            <p className="mt-3">
              <Link className="text-belize-green underline" to="/projects/october-vision-clinic">How the clinic began in 2017</Link>
              {" · "}
              <Link className="text-belize-green underline" to="/projects/second-vision-screening-machine">Vision screening equipment for San Pedro</Link>
            </p>
          </section>

          <div className="flex justify-center">
            <Image 
              src="/lovable-uploads/5c98d9b7-c36a-4f65-a62f-e9a9f52e87f0.png"
              alt="A clinician performing an eye examination for a student at the Stanford Belize Vision Clinic"
              className="h-64 w-full rounded-lg object-cover shadow-md"
            />
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default DoctorsAvailability;

import React from "react";
import { BookOpen, HeartPulse, Home, GraduationCap, ArrowRight, Eye, Calendar, MapPin, Laptop, User, Building2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Image } from "@/components/ui/image";
import { Reveal } from "@/components/ui/reveal";
import { trackDoctorAppointmentClick } from "@/lib/analytics";

const ProgramsSection: React.FC = () => {
  const programs = [
    {
      icon: <GraduationCap className="h-12 w-12 text-white" />,
      title: "School Support",
      description: "Investing in educational infrastructure, textbooks, uniforms, and supplies to help schools provide better learning environments for children.",
      color: "bg-belize-green",
      hoverColor: "hover:bg-belize-green/90",
      path: "/projects/sprc-primary-school",
      link: "San Pedro school project"
    },
    {
      icon: <HeartPulse className="h-12 w-12 text-white" />,
      title: "Healthcare Expansion",
      description: "Supporting healthcare services like the Stanford Belize Vision Clinic to ensure children receive the medical attention they need to thrive.",
      color: "bg-belize-teal",
      hoverColor: "hover:bg-belize-teal/90",
      path: "/doctors",
      link: "Eye clinic in San Pedro"
    },
    {
      icon: <Home className="h-12 w-12 text-white" />,
      title: "Parks & Playgrounds",
      description: "Building and maintaining safe recreational spaces where children can play, exercise, and develop social skills.",
      color: "bg-belize-coral",
      hoverColor: "hover:bg-belize-coral/90",
      path: "/projects",
      link: "Explore projects"
    },
    {
      icon: <Laptop className="h-12 w-12 text-white" />,
      title: "Community Development",
      description: "Constructing facilities such as internet centers in remote villages to bridge the digital divide and provide access to technology.",
      color: "bg-belize-blue",
      hoverColor: "hover:bg-belize-blue/90",
      path: "/projects",
      link: "Explore projects"
    }
  ];

  return (
    <section id="programs" className="section-padding bg-gradient-to-b from-white to-gray-50">
      <div className="container-custom">
        <Reveal className="mx-auto mb-16 max-w-3xl text-center">
          <span className="section-eyebrow mb-4">Our Focus Areas</span>
          <h2 className="mb-6 text-3xl font-bold text-gray-900 md:text-4xl">How does Belize Kids help children?</h2>
          <p className="text-lg text-gray-700">
            We work with local schools, the San Pedro Lions Club and visiting eye doctors.
            Our projects range from furnishing classrooms to providing vision screening equipment.
          </p>
        </Reveal>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {programs.map((program, index) => (
            <Reveal key={index} delay={index * 100} className="h-full">
            <Card 
              className="card-hover flex h-full flex-col overflow-hidden border-none shadow-soft"
            >
              <CardHeader className={`${program.color} flex flex-col items-center justify-center rounded-t-lg px-6 py-8`}>
                <div className="rounded-2xl bg-white/20 p-4 backdrop-blur-sm">
                  {program.icon}
                </div>
              </CardHeader>
              <CardContent className="pt-6 pb-4 px-6">
                <CardTitle className="text-xl mb-3 text-belize-green">{program.title}</CardTitle>
                <CardDescription className="text-gray-700 text-base">
                  {program.description}
                </CardDescription>
              </CardContent>
              <CardFooter className="mt-auto px-6 pb-6">
                <Button asChild variant="ghost" className="tap-area p-0 h-auto whitespace-normal text-left text-belize-green hover:text-belize-blue hover:bg-transparent">
                  <Link to={program.path}>
                    {program.link} <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
            </Reveal>
          ))}
        </div>
        
        <div className="mt-16 mb-8 max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold mb-6 text-belize-green text-center">Featured Initiative: Stanford Belize Vision Clinic</h3>
          <Card className="border-none shadow-xl overflow-hidden">
            <div className="grid md:grid-cols-2 gap-0">
              <div className="bg-belize-blue/10 p-8 flex flex-col justify-center">
                <div className="flex items-center mb-4">
                  <div className="p-3 rounded-full bg-belize-blue/20 mr-4">
                    <Eye className="h-6 w-6 text-belize-blue" />
                  </div>
                  <h4 className="text-xl font-bold text-belize-green">Established in 2017</h4>
                </div>
                <p className="text-gray-700 mb-4">
                  Following a hurricane that damaged San Pedro, Don Listwin (founder of BelizeKids.org) worked with 
                  Dr. Caroline Fisher from Stanford to establish the first eye clinic in the area, providing free eye screenings 
                  and subsidized eyewear for families in need.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-y-3 gap-x-4 mb-6">
                  <div className="flex items-start lg:col-span-2">
                    <MapPin className="h-5 w-5 text-belize-coral mr-2 flex-shrink-0" />
                    <div>
                      <span className="text-sm font-medium">Location</span>
                      <span className="text-xs block text-gray-600">San Pedro Lions Den, 2nd Floor</span>
                      <span className="text-xs block text-gray-600">Barrier Reef Drive, Ambergris Caye</span>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Calendar className="h-5 w-5 text-belize-coral mr-2 flex-shrink-0" />
                    <div>
                      <span className="text-sm font-medium">Operating Since</span>
                      <span className="text-xs block text-gray-600">Regular clinics since 2017</span>
                      <span className="text-xs block text-gray-600">Intermittent schedule</span>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Building2 className="h-5 w-5 text-belize-coral mr-2 flex-shrink-0" />
                    <div>
                      <span className="text-sm font-medium">Partners</span>
                      <span className="text-xs block text-gray-600">Stanford University</span>
                      <span className="text-xs block text-gray-600">San Pedro Lions Club</span>
                    </div>
                  </div>
                </div>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-start">
                    <div className="rounded-full bg-belize-green/20 p-0.5 mr-3 mt-0.5 flex-shrink-0">
                      <svg className="h-3 w-3 text-belize-green" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-sm">Eye screenings for children and adults</span>
                  </li>
                  <li className="flex items-start">
                    <div className="rounded-full bg-belize-green/20 p-0.5 mr-3 mt-0.5 flex-shrink-0">
                      <svg className="h-3 w-3 text-belize-green" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-sm">Partnership with Stanford Medicine ophthalmologists</span>
                  </li>
                  <li className="flex items-start">
                    <div className="rounded-full bg-belize-green/20 p-0.5 mr-3 mt-0.5 flex-shrink-0">
                      <svg className="h-3 w-3 text-belize-green" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-sm">Collaboration with Belize Council for the Visually Impaired (BCVI)</span>
                  </li>
                </ul>
                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
                  <Button asChild variant="belizeBlue">
                    <Link to="/projects/october-vision-clinic">
                      Clinic history <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                      variant="belizeTeal"
                  >
                    <Link
                      to="/doctors"
                      onClick={() =>
                        trackDoctorAppointmentClick(
                          "programs_featured_initiative",
                          "doctors",
                        )
                      }
                    >
                      <User className="h-4 w-4" />
                      Clinic Updates
                    </Link>
                  </Button>
                </div>
              </div>
              <div className="relative min-h-[240px] md:min-h-full">
                <img 
                  src="/lovable-uploads/5c98d9b7-c36a-4f65-a62f-e9a9f52e87f0.png"
                  alt="A clinician performing an eye examination for a student at the Stanford Belize Vision Clinic"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
            </div>
          </Card>
          <div className="text-center mt-6 text-sm text-gray-600">
            <p>
              "Seeing how corrective lenses could impact a student's entire learning experience was impactful." 
              <span className="italic block mt-1">— Dr. Natacha Villegas, Chief Ophthalmology Resident at Stanford</span>
            </p>
          </div>
        </div>
        
        <div className="mt-16 flex flex-col md:flex-row items-center gap-8 bg-white rounded-xl shadow-lg p-8">
          <div className="md:w-1/2">
            <h3 className="text-2xl font-bold mb-4 text-belize-green">Notable Achievements</h3>
            <ul className="space-y-3 mb-6">
              <li className="flex items-start">
                <div className="rounded-full bg-belize-green p-1 mr-3 mt-1 flex-shrink-0">
                  <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span>Awarded over 3,266 scholarships for high school and university students</span>
              </li>
              <li className="flex items-start">
                <div className="rounded-full bg-belize-green p-1 mr-3 mt-1 flex-shrink-0">
                  <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span>Invested nearly $887,000 in textbooks, uniforms, and school supplies</span>
              </li>
              <li className="flex items-start">
                <div className="rounded-full bg-belize-green p-1 mr-3 mt-1 flex-shrink-0">
                  <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span>Built Student Center at Julian Cho Technical High School (2018)</span>
              </li>
              <li className="flex items-start">
                <div className="rounded-full bg-belize-green p-1 mr-3 mt-1 flex-shrink-0">
                  <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span>Constructed Internet Center in San Lucas Village (2022)</span>
              </li>
            </ul>
            <Button asChild variant="belizeGreen">
              <Link to="/projects">
                View Our Projects
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
          </div>
          <div className="md:w-1/2">
            <Image 
              src="/belize-classroom.webp"
              alt="Belizean students in a classroom" 
              className="h-64 w-full rounded-lg object-cover shadow-md md:h-80"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProgramsSection;

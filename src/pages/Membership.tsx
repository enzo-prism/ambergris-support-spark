
import React from "react";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RecurringInvestmentHero from "@/components/RecurringInvestmentHero";
import InvestmentForm from "@/components/InvestmentForm";
import MembershipForm from "@/components/MembershipForm";
import RecurringInvestmentBenefits from "@/components/RecurringInvestmentBenefits";
import { buildSiteUrl, SITE_OG_IMAGE_URL } from "@/lib/site";

const description = "Support school supplies, scholarships and eye care in Belize. Find mailing instructions or ask about monthly giving. The interest form collects no payment.";

const Membership: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Monthly Donations for Children in Belize | Belize Kids</title>
        <meta name="description" content={description} />
        <meta property="og:title" content="Monthly Donations for Children in Belize | Belize Kids" />
        <meta property="og:url" content={buildSiteUrl("/monthly-investment")} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={SITE_OG_IMAGE_URL} />
        <meta property="og:type" content="website" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="canonical" href={buildSiteUrl("/monthly-investment")} />
      </Helmet>
      
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-grow">
          <RecurringInvestmentHero />
          <RecurringInvestmentBenefits />
          <InvestmentForm />
          <MembershipForm />
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Membership;

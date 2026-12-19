import React from "react";
import { Button } from "@/components/ui/button";
import { Mail, PiggyBank } from "lucide-react";
import { trackContactClick } from "@/lib/analytics";

const InvestmentForm: React.FC = () => (
  <section id="investment-form" className="bg-belize-light/50 py-10">
    <div className="container-custom">
      <h2 className="mb-6 text-center text-3xl font-bold text-belize-blue">Ways to Give</h2>
      <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 shadow-soft sm:p-6">
          <h3 className="mb-3 flex items-center gap-2 text-xl font-bold text-belize-green">
            <PiggyBank aria-hidden="true" /> Monthly Giving
          </h3>
          <p className="mb-4 text-gray-700">
            We can help you set up a monthly gift. Online payments are not available yet.
          </p>
          <Button asChild variant="belizeBlue" className="h-auto min-h-11 whitespace-normal px-3 py-2 text-center">
            <a href="#membership-form">Ask about monthly giving</a>
          </Button>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-soft sm:p-6">
          <h3 className="mb-3 flex items-center gap-2 text-xl font-bold text-belize-green">
            <Mail aria-hidden="true" /> Mail a Check
          </h3>
          <p className="text-gray-700">Make checks payable to &ldquo;Belize Kids&rdquo; and use this mailing address.</p>
          <address className="mt-3 font-medium not-italic">
            Belize Kids<br />
            PO BOX 620134<br />
            Woodside, CA 94062
          </address>
        </div>
      </div>
      <p className="mt-6 text-center text-gray-700">
        Other questions?{" "}
        <a
          href="/#contact"
          className="font-medium text-belize-green underline"
          onClick={() => trackContactClick("investment_form", "contact_section")}
        >
          Contact us
        </a>
      </p>
    </div>
  </section>
);

export default InvestmentForm;

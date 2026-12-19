
import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { ArrowRight, PiggyBank } from "lucide-react";
import { trackInvestmentClick } from "@/lib/analytics";

const MembershipPromo: React.FC = () => {
  return (
    <section className="py-12 bg-belize-blue/10">
      <div className="container-custom">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="md:w-2/3">
            <Badge variant="blue" className="mb-2 gap-2 text-xs font-semibold uppercase tracking-wider">
              <PiggyBank className="h-4 w-4" />
              Monthly Investment
            </Badge>
            <h2 className="text-2xl md:text-3xl font-bold text-belize-blue mb-4">
              Create Lasting Impact with Monthly Investing
            </h2>
            <p className="text-lg text-gray-700 mb-0">
              Join our community of monthly investors creating sustainable change for children in Belize. Your consistent support helps provide ongoing healthcare and education programs.
            </p>
          </div>
          <div>
            <Button
              asChild
                variant="belizeBlue"
                className="mt-2 h-auto min-h-12 whitespace-normal px-4 py-3 text-center text-base sm:px-6 sm:text-lg"
            >
              <Link
                to="/monthly-investment"
                onClick={() =>
                  trackInvestmentClick("membership_promo", "monthly_investment")
                }
              >
                <PiggyBank className="mr-2 h-5 w-5" />
                Learn About Investing
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MembershipPromo;

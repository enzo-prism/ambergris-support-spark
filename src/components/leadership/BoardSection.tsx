
import React from "react";
import { Card, CardContent } from "@/components/ui/card";

interface BoardMember {
  name: string;
  role: string;
}

interface BoardSectionProps {
  members: BoardMember[];
}

const BoardSection: React.FC<BoardSectionProps> = ({ members }) => {
  return (
    <Card className="bg-belize-light border-belize-sand">
      <CardContent className="pt-6">
        <h2 className="text-3xl font-bold mb-6 text-belize-green">Our US Board of Directors</h2>
        <div className="mb-6 text-base leading-relaxed text-gray-700 md:text-lg">
          <p>
            Belize Kids is proudly registered as a <span className="whitespace-nowrap">501(c)(3)</span> non-profit organization in the United States. 
            Our US board of directors plays a crucial role in guiding the organization's strategic direction 
            and ensuring financial transparency. The board includes:
          </p>
        </div>
        
        <ul className="grid gap-3 mb-6">
          {members.map((member, index) => (
            <li key={index} className="flex flex-wrap items-center gap-x-2 rounded-lg bg-white p-4 shadow-sm">
              <span className="text-xl text-belize-green">•</span>
              <span className="font-bold text-gray-800">{member.name}</span>
              <span className="text-gray-500">–</span>
              <span className="text-gray-700">{member.role}</span>
            </li>
          ))}
        </ul>
        
        <p className="text-base leading-relaxed text-gray-700 md:text-lg">
          Together, they bring a wealth of experience and a shared passion for making 
          a difference in the lives of Belizean children.
        </p>
      </CardContent>
    </Card>
  );
};

export default BoardSection;

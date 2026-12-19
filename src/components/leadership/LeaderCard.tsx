
import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { LucideIcon } from "lucide-react";
import { Image } from "@/components/ui/image";

interface LeaderCardProps {
  name: string;
  role: string;
  bio: React.ReactNode;
  icon: LucideIcon;
  imageSrc?: string;
}

const LeaderCard: React.FC<LeaderCardProps> = ({ name, role, bio, icon: Icon, imageSrc }) => {
  return (
    <Card className="h-full transition-all duration-300 hover:shadow-lg overflow-hidden">
      <div className="md:flex">
        <div className={`${imageSrc ? 'md:w-1/3' : ''}`}>
          {imageSrc ? (
            <div className="p-5 pb-0 md:p-6 md:pr-0">
              <Image 
                src={imageSrc} 
                alt={name} 
                className="mx-auto h-auto w-full max-w-sm rounded-xl"
              />
            </div>
          ) : null}
        </div>
        <div className={`${imageSrc ? 'md:w-2/3' : 'w-full'}`}>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3 mb-2">
              {!imageSrc && (
                <div className="p-2 rounded-full bg-belize-light">
                  <Icon className="h-6 w-6 text-belize-green" />
                </div>
              )}
              <h3 className="text-2xl font-bold text-belize-green">{name}</h3>
            </div>
            <p className="text-lg font-medium text-belize-teal">{role}</p>
          </CardHeader>
          <Separator className="mx-6 w-auto bg-belize-sand/50" />
          <CardContent className="pt-6">
            <div className="space-y-4 leading-relaxed text-gray-700">
              {bio}
            </div>
          </CardContent>
        </div>
      </div>
    </Card>
  );
};

export default LeaderCard;

import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Calendar, 
  User, 
  ArrowRight,
  Grid,
  LayoutList
} from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  projectCategories,
  projectCategoryConfig,
  projects as projectPosts,
} from "@/content/projects";
import {
  trackProjectFilterChange,
  trackProjectListView,
  trackProjectSelect,
  trackProjectViewModeChange,
} from "@/lib/analytics";

interface ProjectsListProps {
  initialTab?: string;
  onTabChange?: (tab: string) => void;
}

const supportedTabs = ["all", ...projectCategories];

const ProjectsList: React.FC<ProjectsListProps> = ({ 
  initialTab = "all", 
  onTabChange 
}) => {
  const isMobile = useIsMobile();
  // Follow the screen size until the visitor picks a view.
  const [chosenView, setActiveView] = useState<"grid" | "list" | null>(null);
  const activeView = chosenView ?? (isMobile ? "list" : "grid");
  const [activeTab, setActiveTab] = useState<string>("all");
  
  useEffect(() => {
    if (initialTab && supportedTabs.includes(initialTab as (typeof supportedTabs)[number])) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const handleTabChange = (value: string) => {
    const resultCount =
      value === "all"
        ? projectPosts.length
        : projectPosts.filter((project) => project.category === value).length;

    trackProjectFilterChange(value, resultCount);
    setActiveTab(value);
    if (onTabChange) {
      onTabChange(value);
    }
  };

  const filteredProjects = useMemo(
    () =>
      activeTab === "all"
        ? projectPosts
        : projectPosts.filter((project) => project.category === activeTab),
    [activeTab],
  );

  const projectListName =
    activeTab === "all"
      ? "All Projects"
      : `${activeTab.charAt(0).toUpperCase()}${activeTab.slice(1)} Projects`;
  const projectListId = `projects_${activeTab}_${activeView}_page_1`;
  const projectListKey = filteredProjects.map((project) => project.slug).join("|");

  useEffect(() => {
    trackProjectListView(filteredProjects, {
      listId: projectListId,
      listName: projectListName,
      source: "projects_page",
      pageNumber: 1,
      viewMode: activeView,
      projectFilter: activeTab,
    });
  }, [activeTab, activeView, filteredProjects, projectListId, projectListKey, projectListName]);

  return (
    <div id="projects-list" className="py-8 md:py-16 bg-gray-50">
      <div className="container px-4 md:px-6 max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="mb-6">
            <h2 className="text-lg font-medium mb-3 text-gray-800">Filter Projects</h2>
            <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
              {supportedTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={activeTab === tab}
                  onClick={() => handleTabChange(tab)}
                  className="min-h-11 rounded-full border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition-colors hover:border-belize-blue aria-pressed:border-belize-blue aria-pressed:bg-belize-blue aria-pressed:text-white sm:px-5"
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex justify-between items-center mb-4">
            <p aria-live="polite" className="text-sm text-gray-600">
              {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'} found
            </p>
            <ToggleGroup
              type="single"
              aria-label="Project view"
              size="sm"
              variant="outline"
              value={activeView}
              onValueChange={(value) => {
                if (value) {
                  const selectedView = value as "grid" | "list";
                  trackProjectViewModeChange(selectedView, activeTab);
                  setActiveView(selectedView);
                }
              }}
              className="gap-2"
            >
              <ToggleGroupItem
                value="grid"
                aria-label="Grid view"
                className="h-11 min-w-11 data-[state=on]:bg-belize-blue data-[state=on]:text-white data-[state=on]:border-belize-blue"
              >
                <Grid size={16} className="md:mr-1" />
                <span className="sr-only md:not-sr-only">Grid</span>
              </ToggleGroupItem>
              <ToggleGroupItem
                value="list"
                aria-label="List view"
                className="h-11 min-w-11 data-[state=on]:bg-belize-blue data-[state=on]:text-white data-[state=on]:border-belize-blue"
              >
                <LayoutList size={16} className="md:mr-1" />
                <span className="sr-only md:not-sr-only">List</span>
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
        
        {activeView === "grid" ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8 mb-8 md:mb-12"
            key={`grid-${activeTab}`}
          >
            {filteredProjects.length > 0 ? (
              filteredProjects.map((post, index) => (
                <div key={post.slug}>
                  {(() => {
                    const categoryConfig = projectCategoryConfig[post.category];
                    const CategoryIcon = categoryConfig.icon;

                    return (
                  <Card className="card-hover flex h-full flex-col overflow-hidden border border-gray-100 bg-white shadow-soft hover:border-belize-green/20">
                    <div className="h-12 flex items-center px-4 border-b border-gray-100">
                      <div className={`${categoryConfig.color} p-1.5 rounded-md mr-3`}>
                        <CategoryIcon className="h-5 w-5 text-white" />
                      </div>
                      <Badge variant="outline" className="border-gray-200 text-gray-700 capitalize">
                        {post.category}
                      </Badge>
                    </div>
                    <CardContent className="flex flex-1 flex-col pt-5 px-4 md:px-6 md:pt-6 pb-4 md:pb-6">
                      <div className="flex items-center text-xs md:text-sm text-gray-500 mb-3 gap-3 flex-wrap">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 flex-shrink-0" />
                          <span>{post.date}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <User className="h-3.5 w-3.5 flex-shrink-0" />
                          <span>{post.author}</span>
                        </div>
                      </div>
                      <h3 className="text-lg font-bold text-belize-green mb-2">
                        {post.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                        {post.excerpt}
                      </p>
                      <Link
                        to={`/projects/${post.slug}`}
                        className="text-belize-blue tap-area hover:underline inline-flex items-center text-sm font-medium mt-auto self-start"
                        onClick={() =>
                          trackProjectSelect(post, {
                            listId: projectListId,
                            listName: projectListName,
                            source: "projects_page",
                            index: index + 1,
                          })
                        }
                      >
                        Read more<span className="sr-only"> about {post.title}</span> <ArrowRight className="ml-1 h-3.5 w-3.5" />
                      </Link>
                    </CardContent>
                  </Card>
                    );
                  })()}
                </div>
              ))
            ) : (
              <div className="col-span-full py-8 text-center">
                <p className="text-gray-500">No projects found for this category.</p>
              </div>
            )}
          </div>
        ) : (
          <div
            className="flex flex-col gap-4 mb-8 md:mb-12"
            key={`list-${activeTab}`}
          >
            {filteredProjects.length > 0 ? (
              filteredProjects.map((post, index) => (
                <div key={post.slug}>
                  {(() => {
                    const categoryConfig = projectCategoryConfig[post.category];
                    const CategoryIcon = categoryConfig.icon;

                    return (
                  <Card className="overflow-hidden border border-gray-100 bg-white shadow-soft transition-all hover:border-belize-green/20 hover:shadow-glow">
                    <div className="flex flex-row">
                      <div className="hidden w-16 shrink-0 sm:flex items-center justify-center p-3 bg-gray-50 border-r border-gray-100">
                        <div className={`${categoryConfig.color} p-2 rounded-md`}>
                          <CategoryIcon className="h-5 w-5 text-white" />
                        </div>
                      </div>
                      <div className="p-4 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <Badge variant="outline" className="border-gray-200 text-gray-700 capitalize text-xs">
                            {post.category}
                          </Badge>
                          <span className="text-xs text-gray-500 flex items-center">
                            <Calendar className="h-3 w-3 mr-1 flex-shrink-0" />
                            {post.date}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-belize-green mb-1.5">
                          {post.title}
                        </h3>
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                          {post.excerpt}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs text-gray-500 flex items-center">
                            <User className="h-3 w-3 mr-1 flex-shrink-0" />
                            {post.author}
                          </span>
                          <Link
                            to={`/projects/${post.slug}`}
                            className="text-belize-blue tap-area hover:underline inline-flex items-center text-sm font-medium"
                            onClick={() =>
                              trackProjectSelect(post, {
                                listId: projectListId,
                                listName: projectListName,
                                source: "projects_page",
                                index: index + 1,
                              })
                            }
                          >
                            Read more<span className="sr-only"> about {post.title}</span> <ArrowRight className="ml-1 h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </Card>
                    );
                  })()}
                </div>
              ))
            ) : (
              <div className="py-8 text-center">
                <p className="text-gray-500">No projects found for this category.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectsList;

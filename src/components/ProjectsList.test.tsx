// @vitest-environment jsdom
import React from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { projects, projectCategories } from "@/content/projects";
import ProjectsList from "./ProjectsList";

afterEach(cleanup);

it("exposes every category and keeps the selected filter in sync with the results", async () => {
  const user = userEvent.setup();
  const onTabChange = vi.fn();
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ProjectsList onTabChange={onTabChange} />
    </MemoryRouter>,
  );
  const filters = within(screen.getByRole("group", { name: "Filter projects" }));
  for (const category of [...projectCategories, "all"]) {
    const button = filters.getByRole("button", { name: new RegExp(`^${category}$`, "i") });
    await user.click(button);
    expect(filters.getByRole("button", { pressed: true })).toBe(button);
    expect(onTabChange).toHaveBeenLastCalledWith(category);
    const matches = projects.filter(project => category === "all" || project.category === category);
    const links = screen.getAllByRole("link", { name: /^Read more/ });
    expect(links.map(link => link.getAttribute("href"))).toEqual(matches.map(project => `/projects/${project.slug}`));
  }
});

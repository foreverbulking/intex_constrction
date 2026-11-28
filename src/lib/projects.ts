import type { ImageMetadata } from "astro";
import projectsData from "@/data/projects.json";
import { asset } from "./assets";

export type Project = {
  locationName: string;
  projectName: string;
  address: string;
  dateStarted?: string;
  dateCompleted?: string;
  scope: string;
  shortDescription: string;
  category: string;
  featured: boolean;
  thumbnail: string;
  images: string[];
  imageAlts?: Record<string, string>;
};

/** The optimisable image for a file name listed in projects.json. Throws at build time if the file is missing. */
export const projectImage = (file: string): ImageMetadata => asset(`projects/${file}`);

export function projectAlt(project: Project, file: string): string {
  return project.imageAlts?.[file] ?? `${project.locationName}, ${project.address}`;
}

export function projectSlug(project: Pick<Project, "locationName" | "projectName">): string {
  return `${project.locationName} ${project.projectName}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .trim();
}

export function projectDates(project: Project): string {
  if (!project.dateStarted) return "";
  return project.dateCompleted ? `${project.dateStarted} – ${project.dateCompleted}` : project.dateStarted;
}

export const projects: Project[] = projectsData;

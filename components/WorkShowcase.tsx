"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPublishedProjects, normalizeExternalUrl, type PublicProject } from "@/lib/site-data";

const daddysKitchenProject: PublicProject = {
  id: "daddys-kitchen-restaurant-website",
  title: "Daddy's Kitchen",
  category: "Restaurant website & ordering",
  summary: "A customer-facing restaurant website with a live menu, basket checkout and a private kitchen workspace for incoming orders.",
  image_url: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1100&q=85",
  project_url: "https://daddys-kitchen.vercel.app",
  sort_order: -1
};

export function WorkShowcase({ limit }: { limit?: number }) {
  const [projects, setProjects] = useState<PublicProject[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    getPublishedProjects().then((items) => {
      if (!active) return;
      setProjects([
        daddysKitchenProject,
        ...items.filter((item) => item.id !== daddysKitchenProject.id),
      ]);
      setLoaded(true);
    });
    return () => { active = false; };
  }, []);

  if (!loaded) return <div className="work-empty" aria-live="polite">Loading selected projects…</div>;
  if (!projects.length) return <div className="work-empty">Published projects will appear here when they are added in the admin portal.</div>;

  return (
    <div className="work-grid work-grid-expanded">
      {projects.slice(0, limit ?? projects.length).map((project) => {
        const projectHref = project.project_url.startsWith("/")
          ? project.project_url
          : normalizeExternalUrl(project.project_url);
        const cardContent = (
          <>
            <div className="work-art work-image-wrap">
              {project.image_url
                ? <img src={project.image_url} alt={project.title} loading="lazy" decoding="async" />
                : <div className="work-art-placeholder"><span>{project.category}</span><strong>{project.title}</strong></div>}
            </div>
            <div className="work-caption">
              <div><small>{project.category}</small><h3>{project.title}</h3></div>
              <ArrowUpRight aria-hidden="true" color="#0879ed" />
            </div>
          </>
        );
        return (
          <article className="work-card" key={project.id}>
            {projectHref ? (
              projectHref.startsWith("/")
                ? <Link className="work-project-link" href={projectHref} aria-label={"Explore " + project.title}>{cardContent}</Link>
                : <a className="work-project-link" href={projectHref} target="_blank" rel="noopener noreferrer" aria-label={"Open " + project.title + " in a new tab"}>{cardContent}</a>
            ) : cardContent}
            <p className="work-note">{project.summary}</p>
          </article>
        );
      })}
    </div>
  );
}

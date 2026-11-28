"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { getPublishedProjects, type PublicProject } from "@/lib/site-data";

export function WorkShowcase({ limit }: { limit?: number }) {
  const [projects, setProjects] = useState<PublicProject[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    getPublishedProjects().then((items) => {
      if (!active) return;
      setProjects(items);
      setLoaded(true);
    });
    return () => { active = false; };
  }, []);

  if (!loaded) return <div className="work-empty" aria-live="polite">Loading selected projects…</div>;
  if (!projects.length) return <div className="work-empty">Selected projects will be added here as they are completed.</div>;

  return (
    <div className="work-grid work-grid-expanded">
      {projects.slice(0, limit ?? projects.length).map((project) => (
        <article className="work-card" key={project.id}>
          <div className="work-art work-image-wrap">
            {project.image_url && <img src={project.image_url} alt={project.title} loading="lazy" decoding="async" />}
          </div>
          <div className="work-caption">
            <div><small>{project.category}</small><h3>{project.title}</h3></div>
            {project.project_url && (
              <a href={project.project_url} target="_blank" rel="noreferrer" aria-label={"Open " + project.title}>
                <ArrowUpRight color="#0879ed" />
              </a>
            )}
          </div>
          <p className="work-note">{project.summary}</p>
        </article>
      ))}
    </div>
  );
}

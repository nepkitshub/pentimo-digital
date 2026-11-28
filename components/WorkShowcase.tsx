"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Coffee } from "lucide-react";
import { getPublishedProjects, normalizeExternalUrl, type PublicProject } from "@/lib/site-data";

const cafeOrderingConcept:PublicProject={
  id:"pentimo-cafe-hotel-ordering-concept",
  title:"Café & Hotel QR Ordering",
  category:"Digital product concept",
  summary:"A phone-friendly QR menu and table or room ordering experience, with a management dashboard for café and hotel teams.",
  image_url:"",
  project_url:"/work/cafe-hotel-ordering",
  sort_order:-1
};

export function WorkShowcase({ limit }: { limit?: number }) {
  const [projects, setProjects] = useState<PublicProject[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    getPublishedProjects().then((items) => {
      if (!active) return;
      setProjects([cafeOrderingConcept,...items.filter(item=>item.id!==cafeOrderingConcept.id)]);
      setLoaded(true);
    });
    return () => { active = false; };
  }, []);

  if (!loaded) return <div className="work-empty" aria-live="polite">Loading selected projects…</div>;
  if (!projects.length) return <div className="work-empty">Published projects will appear here when they are added in the admin portal.</div>;

  return (
    <div className="work-grid work-grid-expanded">
      {projects.slice(0, limit ?? projects.length).map((project) => {
        const projectHref=project.project_url.startsWith("/")
          ? project.project_url
          : normalizeExternalUrl(project.project_url);
        const cardContent=(
          <>
            <div className="work-art work-image-wrap">
              {project.image_url
                ? <img src={project.image_url} alt={project.title} loading="lazy" decoding="async" />
                : <div className="work-cafe-cover"><span className="work-cafe-cover-kicker">PENTIMO DIGITAL · PRODUCT CONCEPT</span><div className="work-cafe-cover-screen"><span><Coffee size={20}/></span><strong>THE DAILY<br/>TABLE</strong><small>SCAN · ORDER · ENJOY</small><div className="work-cafe-cover-menu"><i/><i/><i/></div></div><b>QR MENU<br/>+ ORDERING</b></div>}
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
                ? <Link className="work-project-link" href={projectHref} aria-label={"Explore "+project.title}>{cardContent}</Link>
                : <a className="work-project-link" href={projectHref} target="_blank" rel="noopener noreferrer" aria-label={"Open "+project.title+" in a new tab"}>{cardContent}</a>
            ) : cardContent}
            <p className="work-note">{project.summary}</p>
          </article>
        );
      })}
    </div>
  );
}

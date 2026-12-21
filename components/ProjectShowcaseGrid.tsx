import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '@/lib/projects';

/** "What we build" grid of solution showcases (server component, fully crawlable). */
export default function ProjectShowcaseGrid({ projects }: { projects: Project[] }) {
  if (projects.length === 0) return null;
  return (
    <section className="dcs-project-more dcs-project-showcase" id="solution-showcases" aria-labelledby="showcase-title">
      <div className="container">
        <span className="dcs-project-badge">What we build</span>
        <h2 id="showcase-title">Solution showcases for businesses in Lahore and across Pakistan</h2>
        <p className="dcs-project-showcase-lead">
          Each showcase explains a typical project: what is included, how it runs week by week, timelines, pricing in PKR
          and answers to common questions.
        </p>
        <ul className="dcs-project-grid">
          {projects.map((p) => (
            <li key={p.slug}>
              <Link href={`/portfolio/${p.slug}`} className="dcs-project-tile">
                {p.image && <Image src={p.image} alt="" width={400} height={400} sizes="(max-width: 700px) 90vw, 360px" />}
                <span className="dcs-project-tile-cat">{p.category}</span>
                <strong>{p.title}</strong>
                <span className="dcs-project-tile-sum">{p.summary}</span>
                <span className="dcs-project-tile-more">
                  Read the scope <ArrowUpRight size={15} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

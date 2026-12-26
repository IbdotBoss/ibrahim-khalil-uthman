import type { Metadata } from "next";
import Link from "next/link";
import Desk, { CLOSE_TO_HOME } from "@/components/Desk";
import { recordsOf } from "@/data/records";
import { shots } from "@/lib/images";

const TITLE = "Work · Ibrahim Uthman";
const DESCRIPTION = "Apps and tools Ibrahim Uthman has built, where he has worked, and his certificates.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/work" },
  openGraph: { type: "website", url: "/work", title: TITLE, description: DESCRIPTION, images: ["/og.png"] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og.png"] },
};

export default function Work() {
  const pictures = shots();
  return (
    <Desk title="Work" here="/work" close={CLOSE_TO_HOME}>
      <div className="pagehead">
        <h1>Things I&rsquo;ve built</h1>
      </div>
      {recordsOf("projects").map((r) => {
        const shot = r.shot ? pictures[r.shot] : undefined;
        const text = r.brief ? [r.brief] : [r.problem, r.built];
        return (
          <article className="band" id={r.id} key={r.id}>
            <h2>{r.name}</h2>
            {text.map((t) => t && <p key={t}>{t}</p>)}
            <p className="small">
              {r.fields.stack}, {r.fields.year}
            </p>
            {(r.href || r.repo) && (
              <p className="go">
                {r.href && (
                  <a href={r.href} aria-label={`Open ${r.name}`}>
                    Open {r.name}
                  </a>
                )}
                {r.repo && (
                  <a href={r.repo} aria-label={`${r.name} code on GitHub`}>
                    Code on GitHub
                  </a>
                )}
              </p>
            )}
            {shot && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shot.src} alt={`${r.name}, a screenshot`} width={shot.width} height={shot.height} loading="lazy" />
            )}
          </article>
        );
      })}

      <section className="part">
        <h2>Where I&rsquo;ve worked</h2>
        {recordsOf("experience").map((r) => (
          <article className="job" key={r.id}>
            <h3>{r.name}</h3>
            <p className="small">
              {r.fields.company}, {r.fields.type.toLowerCase()}, {r.fields.period}
            </p>
            <p>{r.brief}</p>
          </article>
        ))}
      </section>

      <section className="part">
        <h2>Certificates</h2>
        <ul className="rows">
          {recordsOf("certifications").map((r) => (
            <li key={r.id}>
              <strong>{r.name}</strong>
              <span>
                {r.fields.issuer}, {r.fields.year}
              </span>
            </li>
          ))}
        </ul>
        <p>
          My skills and degree are on <Link href="/cv">my CV</Link>.
        </p>
      </section>
    </Desk>
  );
}

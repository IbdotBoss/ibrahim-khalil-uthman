import type { Metadata } from "next";
import Desk, { CLOSE_TO_HOME } from "@/components/Desk";
import { profile, recordsOf } from "@/data/records";
import "./cv.css";

export const metadata: Metadata = {
  title: "Ibrahim Uthman — CV",
  description: "ServiceNow Developer. CSA and CAD certified.",
  alternates: { canonical: "/cv" },
};

const contact = recordsOf("contact");
const experience = recordsOf("experience");
const certifications = recordsOf("certifications");
const education = recordsOf("education");
const skills = recordsOf("skills");
const projects = recordsOf("projects");

export default function CV() {
  return (
    <Desk title="CV" here="/cv" close={CLOSE_TO_HOME} stickers={["dunk", "urus"]}>
      <div className="cv">
        <header className="cvhead">
          <h1>{profile.name}</h1>
          <p className="cvrole">ServiceNow Developer · CSA, CAD</p>
          <p className="cvcontact">
            {contact
              .filter((r) => r.id !== "cv")
              .map((r) => (
                <a href={r.href} key={r.id}>
                  {r.id === "email" ? "" : `${r.name} `}
                  {r.fields.handle}
                </a>
              ))}
          </p>
        </header>

        <section>
          <h2>Experience</h2>
          {experience.map((r) => (
            <article className="cventry" key={r.id}>
              <div className="cvrow">
                <span className="cvtitle">{r.name}</span>
                <span className="cvmeta">{r.fields.period}</span>
              </div>
              <div className="cvrow cvsub">
                <span>{r.fields.company}</span>
                <span className="cvmeta">{r.fields.type}</span>
              </div>
              {(r.problem || r.built) && (
                <ul>
                  {r.problem && <li>{r.problem}</li>}
                  {r.built && <li>{r.built}</li>}
                </ul>
              )}
            </article>
          ))}
        </section>

        <section>
          <h2>Projects</h2>
          {projects.filter((r) => r.onCv).map((r) => (
            <article className="cventry" key={r.id}>
              <div className="cvrow">
                <span className="cvtitle">{r.name}</span>
                <span className="cvmeta">{r.fields.stack}</span>
              </div>
              {r.built && <ul><li>{r.built}</li></ul>}
            </article>
          ))}
        </section>

        <section>
          <h2>Skills</h2>
          {skills.map((r) => (
            <div className="cvrow cvskill" key={r.id}>
              <span className="cvtitle">{r.name}</span>
              <span>{r.fields.value}</span>
            </div>
          ))}
        </section>

        <div className="cvcols">
          <section>
            <h2>Certifications</h2>
            {certifications.map((r) => (
              <div className="cvrow" key={r.id}>
                <span>{r.name}</span>
                <span className="cvmeta">{r.fields.year}</span>
              </div>
            ))}
          </section>

          <section>
            <h2>Education</h2>
            {education.map((r) => (
              <div key={r.id}>
                <div className="cvrow">
                  <span className="cvtitle">{r.name}</span>
                  <span className="cvmeta">{r.fields.period}</span>
                </div>
                <div className="cvrow cvsub">
                  <span>{r.fields.institution}</span>
                  <span className="cvmeta">{r.fields.result}</span>
                </div>
              </div>
            ))}
          </section>
        </div>

        <p className="cvprint">
          This page prints clean. Use your browser’s print dialogue and save as PDF.
        </p>
      </div>
    </Desk>
  );
}

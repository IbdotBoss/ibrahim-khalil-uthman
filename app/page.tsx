import Link from "next/link";
import Desk from "@/components/Desk";
import Draggable from "@/components/Draggable";
import { about, recordsOf } from "@/data/records";
import { shots } from "@/lib/images";
import { posts, shortDate } from "@/lib/writing";

export default function Home() {
  const pictures = shots();
  // No posts, no section. The page has to look finished either way.
  const latest = posts().filter((p) => p.home).slice(0, 5);
  return (
    <Desk title={about.name} note>
      <section className="hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="bismillah" src="/stickers/bismillah.jpg" alt="Bismillah" width={499} height={108} />
        <h1>
          Hey, I&rsquo;m <br />
          Ibrahim
        </h1>
        <div className="herotext">
          {about.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <p className="go">
            <Link className="button" href="/cv">
              Read my CV
            </Link>
            <Link href="/work">See my work</Link>
          </p>
        </div>
        <div className="me">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/stickers/photo.webp" alt="Ibrahim Uthman" width={420} height={560} fetchPriority="high" />
          <Draggable className="nameplate">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/mr-faaja.webp" alt="Mr. Faaja" width={600} height={218} draggable={false} />
          </Draggable>
        </div>
      </section>

      <section className="part">
        <h2>Things I&rsquo;ve built</h2>
        <ul className="built">
          {recordsOf("projects").map((r) => {
            const shot = r.shot ? pictures[r.shot] : undefined;
            return (
              <li key={r.id}>
                <Link href={`/work#${r.id}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {shot && <img src={shot.src} alt="" width={shot.width} height={shot.height} loading="lazy" />}
                  <span className="big">{r.name}</span>
                  <span className="small">{r.fields.stack}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {latest.length > 0 && (
        <section className="part">
          <h2>Blog</h2>
          <ul className="rows">
            {latest.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`}>{p.title}</Link>
                <span>{p.draft ? "Draft" : shortDate(p.date)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="part">
        <h2>Where I&rsquo;ve worked</h2>
        <ul className="rows">
          {recordsOf("experience").map((r) => (
            <li key={r.id}>
              <strong>{r.name}</strong>
              <span>
                {r.fields.company}, {r.fields.period}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="part hello" id="hello">
        <h2>Say hello</h2>
        <ul className="contacts">
          {recordsOf("contact")
            .filter((r) => r.id !== "cv")
            .map((r) => (
              <li key={r.id}>
                <a href={r.href}>{r.id === "email" ? r.fields.handle : r.name}</a>
              </li>
            ))}
        </ul>
      </section>
    </Desk>
  );
}

import Link from "next/link";
import { profile } from "@/data/records";

export default function WritingHeader() {
  const { name, greenIndex: g } = profile;
  return (
    <>
      <a className="skiplink" href="#main">
        Skip to content
      </a>
      <header className="wheader">
        <Link className="wordmark" href="/">
          {name.slice(0, g)}
          <span className="mark">{name.slice(g, g + 1)}</span>
          {name.slice(g + 1)}
        </Link>
        <nav aria-label="Site">
          <Link className="pill" href="/writing">
            Writing
          </Link>
        </nav>
      </header>
    </>
  );
}

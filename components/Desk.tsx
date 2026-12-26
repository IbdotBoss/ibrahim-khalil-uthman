import Link from "next/link";
import { about, profile } from "@/data/records";
import { imageMeta, stickerFiles } from "@/lib/images";
import Clock from "./Clock";
import Stickers from "./Stickers";

type Props = {
  /** What the window's top strip says. */
  title: string;
  /** Which page this is, so its icon can say so. */
  here?: "/work" | "/blog" | "/cv";
  /** Where the window's close button goes. The home page has none. */
  close?: { href: string; label: string };
  /** Sticker names to lay out. Leave it out for all of them. */
  stickers?: string[];
  /** Show the disclaimer among the stickers. */
  note?: boolean;
  children: React.ReactNode;
};

export const CLOSE_TO_HOME = { href: "/", label: "Close and go home" };

/** Every page: the bar on top, the things on the desk, and one window. */
export default function Desk({ title, here, close, stickers, note, children }: Props) {
  const { name, greenIndex: g } = profile;
  const current = (page: Props["here"]) => (here === page ? "page" : undefined);
  return (
    <>
      <a className="skiplink" href="#main">
        Skip to content
      </a>
      <header className="bar">
        <Link className="wordmark" href="/">
          {name.slice(0, g)}
          <span className="mark">{name.slice(g, g + 1)}</span>
          {name.slice(g + 1)}
        </Link>
        <Clock />
      </header>
      <p id="draghint" hidden>
        Drag it, or move it with the arrow keys.
      </p>
      <div className="desk">
        <nav className="icons" aria-label="Site">
          {/* Ibrahim drew this on a screenshot to show where the link should go. It stayed. */}
          <Link className="blogicon" href="/blog" aria-current={current("/blog")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/blog-hand.png" alt="Blog" width={480} height={263} />
          </Link>
          <Link href="/work" aria-current={current("/work")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/stickers/pepe.webp" alt="" width={360} height={427} />
            <span>Work</span>
          </Link>
          <Link href="/cv" aria-current={current("/cv")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="sheet" src="/cv-sheet.webp" alt="" width={240} height={320} />
            <span>CV</span>
          </Link>
          <Link href="/#hello">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/stickers/avatar.jpg" alt="" width={160} height={160} />
            <span>Say hello</span>
          </Link>
        </nav>
        <main className="window" id="main" tabIndex={-1}>
          <div className="strip">
            <span>{title}</span>
            {close && (
              <Link className="close" href={close.href} aria-label={close.label}>
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
                  <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="2.5" fill="none" />
                </svg>
              </Link>
            )}
          </div>
          {children}
        </main>
        {stickers?.length !== 0 && (
          <Stickers files={stickerFiles().map((file) => ({ file, ...imageMeta(file) }))} only={stickers} note={note ? about.caution : undefined} />
        )}
      </div>
    </>
  );
}

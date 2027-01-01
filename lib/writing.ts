import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

export type Post = {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM, optional */
  time: string;
  topic: string;
  summary: string;
  /** Listed on the homepage. Every published post is listed on /writing. */
  home: boolean;
  draft: boolean;
  html: string;
};

// content/writing is published. content/drafts is ignored by git, because this
// repository is public, and shows only while running `npm run dev`.
// To publish a post, move its file from drafts to writing.
const PUBLISHED = path.join(process.cwd(), "content", "writing");
const DRAFTS = path.join(process.cwd(), "content", "drafts");

function read(folder: string, file: string): Post {
  const text = fs.readFileSync(path.join(folder, file), "utf8").replaceAll("\r\n", "\n");
  const [, head, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text) ?? [];
  if (head === undefined || body === undefined) {
    throw new Error(`${file} must start with the settings block. Copy content/writing/_template.md.`);
  }
  const settings = new Map<string, string>();
  for (const line of head.split("\n")) {
    const at = line.indexOf(":");
    if (at > 0) settings.set(line.slice(0, at).trim(), line.slice(at + 1).trim());
  }
  const need = (key: string) => {
    const value = settings.get(key);
    if (!value) throw new Error(`${file} has no "${key}".`);
    return value;
  };
  const date = need("date");
  const real = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(real.getTime()) || real.toISOString().slice(0, 10) !== date) {
    throw new Error(`${file}: write a real date like 2027-01-31.`);
  }
  const time = settings.get("time") ?? "";
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new Error(`${file}: write the time like 21:05.`);
  }
  if (!/^[a-z0-9-]+\.md$/.test(file)) {
    throw new Error(`${file}: use only small letters, numbers and dashes in the file name. It becomes the address.`);
  }
  if (folder === PUBLISHED && settings.has("draft")) {
    throw new Error(`${file} is marked as a draft but sits in content/writing. Move it to content/drafts.`);
  }
  return {
    slug: file.replace(/\.md$/, ""),
    title: need("title"),
    date,
    time,
    topic: need("topic"),
    summary: settings.get("summary") ?? "",
    home: settings.get("home") !== "no",
    draft: folder === DRAFTS,
    html: marked.parse(body, { async: false }),
  };
}

export function posts(): Post[] {
  const folders = process.env.NODE_ENV === "development" ? [PUBLISHED, DRAFTS] : [PUBLISHED];
  return folders
    .filter((folder) => fs.existsSync(folder))
    .flatMap((folder) =>
      fs
        .readdirSync(folder)
        .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
        .map((f) => read(folder, f))
    )
    // A local draft of a published post stands in for it while previewing.
    .filter((p, _, all) => p.draft || !all.some((other) => other.draft && other.slug === p.slug))
    .toSorted((a, b) => b.date.localeCompare(a.date));
}

const format = (month: "long" | "short") => (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month, year: "numeric", timeZone: "UTC" });
export const longDate = format("long");
export const shortDate = format("short");

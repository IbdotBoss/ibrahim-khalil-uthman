import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { longDate, posts, type Post } from "@/lib/writing";
import BlogHeader from "../BlogHeader";
import "../blog.css";

type Props = { params: Promise<{ slug?: string[] }> };

const DESCRIPTION = "Notes by Ibrahim Uthman on building things, working with AI agents and what he learns along the way.";

// One route for the list and the posts. A separate post route cannot be exported
// while nothing is published, and that would block every other change to the site.
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ slug: [] as string[] }, ...posts().map((p) => ({ slug: [p.slug] }))];
}

const find = (slug?: string[]) => (slug?.length === 1 ? posts().find((p) => p.slug === slug[0]) : undefined);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = find(slug);
  const url = post ? `/blog/${post.slug}` : "/blog";
  const title = post?.title ?? "Blog";
  const description = post?.summary || DESCRIPTION;
  return {
    title: `${title} · Ibrahim Uthman`,
    description,
    alternates: { canonical: url },
    robots: posts().length === 0 ? { index: false } : undefined,
    openGraph: post
      ? { type: "article", url, title, description, publishedTime: post.date, authors: ["Ibrahim Uthman"], images: ["/og.png"] }
      : { type: "website", url, title, description, images: ["/og.png"] },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}

function List() {
  const all = posts();
  return (
    <main className="wmain" id="main">
      <h1 className="wtitle">Blog</h1>
      {all.length === 0 && <p>Nothing here yet. The first post is still a draft.</p>}
      <ul className="wlist">
        {all.map((p) => (
          <li key={p.slug}>
            <h2>
              <Link href={`/blog/${p.slug}`}>{p.title}</Link>
              {p.draft && <span className="wdraft">Draft</span>}
            </h2>
            {p.summary && <p>{p.summary}</p>}
            <p className="wmeta">
              <time dateTime={p.date}>{longDate(p.date)}</time>
              <span>{p.topic}</span>
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}

function Article({ post }: { post: Post }) {
  return (
    <main className="wmain" id="main">
      <article>
        <h1 className="wtitle">{post.title}</h1>
        <p className="wmeta">
          <time dateTime={post.time ? `${post.date}T${post.time}` : post.date}>
            {longDate(post.date)}
            {post.time && `, ${post.time}`}
          </time>
          <span>{post.topic}</span>
          {post.draft && <span className="wdraft">Draft</span>}
        </p>
        {/* The Markdown is Ibrahim's own file in this repository, not input from visitors. */}
        <div className="wbody" dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>
      <p className="wback">
        <Link href="/blog">All posts</Link>
      </p>
    </main>
  );
}

export default async function BlogPage({ params }: Props) {
  const { slug } = await params;
  if (!slug?.length) {
    return (
      <>
        <BlogHeader />
        <List />
      </>
    );
  }
  const post = find(slug);
  if (!post) notFound();
  return (
    <>
      <BlogHeader />
      <Article post={post} />
    </>
  );
}

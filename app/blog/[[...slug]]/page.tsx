import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { longDate, posts, type Post } from "@/lib/writing";
import Desk, { CLOSE_TO_HOME } from "@/components/Desk";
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

// A short page, so only a few things sit beside it.
const BESIDE = ["cat", "basketball", "bee", "urus"];

function List() {
  const all = posts();
  return (
    <Desk title="Blog" here="/blog" close={CLOSE_TO_HOME} stickers={BESIDE}>
      <div className="pagehead">
        <h1>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="drawn" src="/blog-hand.png" alt="Blog" width={480} height={263} />
        </h1>
        {all.length === 0 && (
          <>
            <p className="lead">No posts yet.</p>
            <p>
              <Link className="button" href="/work">
                See my work
              </Link>
            </p>
          </>
        )}
      </div>
      {all.length > 0 && (
        <ul className="posts">
          {all.map((p) => (
            <li key={p.slug}>
              <h2>
                <Link href={`/blog/${p.slug}`}>{p.title}</Link>
              </h2>
              {p.summary && <p>{p.summary}</p>}
              <p className="small">
                {p.draft && "Draft, "}
                <time dateTime={p.date}>{longDate(p.date)}</time>, {p.topic}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Desk>
  );
}

function Article({ post }: { post: Post }) {
  return (
    <Desk title="Blog" here="/blog" close={{ href: "/blog", label: "Close and go back to all posts" }} stickers={BESIDE}>
      <article>
        <header className="pagehead">
          <h1>{post.title}</h1>
          <p className="small">
            {post.draft && "Draft, "}
            <time dateTime={post.date}>{longDate(post.date)}</time>, {post.topic}
          </p>
        </header>
        {/* The Markdown is Ibrahim's own file in this repository, not input from visitors. */}
        <div className="body" dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>
      <p className="part">
        <Link href="/blog">All posts</Link>
      </p>
    </Desk>
  );
}

export default async function BlogPage({ params }: Props) {
  const { slug } = await params;
  if (!slug?.length) return <List />;
  const post = find(slug);
  if (!post) notFound();
  return <Article post={post} />;
}

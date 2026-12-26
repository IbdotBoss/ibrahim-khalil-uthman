/** Vercel also publishes other branches, to try a design. Only main is the real site. */
export const IS_REAL_SITE = (process.env.VERCEL_GIT_COMMIT_REF ?? "main") === "main";

/** The address used in shared links, the sitemap and canonical tags. */
export const SITE = IS_REAL_SITE ? "https://www.ibrahimuthman.me" : `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;

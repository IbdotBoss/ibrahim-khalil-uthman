import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One, Schibsted_Grotesk } from "next/font/google";
import { IS_REAL_SITE, SITE } from "./site";
import "./globals.css";

const shout = Dela_Gothic_One({ subsets: ["latin"], weight: "400", variable: "--font-shout", display: "swap" });
const text = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-text", display: "swap" });

// The tab and the home screen say Mr. Faaja; the page itself, the wordmark and
// the CV all still say the name a recruiter is searching for.
const TITLE = "Mr. Faaja";
const NAME = "Ibrahim Uthman";
const DESCRIPTION = "Let’s tinker and figure things out. Ibrahim Uthman builds web apps and ServiceNow integrations.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  // A design on trial must not compete with the real site in search.
  robots: IS_REAL_SITE ? undefined : { index: false, follow: false },
  openGraph: {
    type: "website",
    url: "/",
    siteName: NAME,
    title: NAME,
    description: DESCRIPTION,
    locale: "en_GB",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Hey, I’m Ibrahim" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@IbdotBoss",
    creator: "@IbdotBoss",
    title: NAME,
    description: DESCRIPTION,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  // The bar on top is a solid colour, so covering the notch is safe as long as
  // its padding uses the insets. See globals.css.
  viewportFit: "cover",
  themeColor: "#101418",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${shout.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}

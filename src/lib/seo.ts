// Everything search engines and AI answer engines read about the site lives
// here: titles, descriptions, and the structured data that
// says who Hari is. None of it changes what's on screen.

// Set this to the live address once the site has one, e.g. "https://example.com".
// While it is empty, canonical and og:url tags are left out.
export const SITE_URL = "";

export const NAME = "Hari Kiran";
export const ABOUT_SHORT =
  "Hari Kiran is a software engineer building AI voice agents and computer-vision projects, with Python and GIS work on urban analysis.";

export const PROFILES = ["https://github.com/HariKiran30/", "https://www.linkedin.com/in/hari-kiran-tiriveedi/"];

export const person = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: NAME,
  alternateName: ["Hari"],
  url: SITE_URL,
  email: "mailto:harikirantiriveedi30@gmail.com",
  jobTitle: "Software Engineer",
  description: ABOUT_SHORT,
  knowsAbout: ["AI agents", "Voice AI", "Computer vision", "Python", "GIS"],
 sameAs: PROFILES,
};

// Turn a JSON-LD object into a <script> entry for a route's head.
export const jsonLd = (data: Record<string, unknown>) => ({
  type: "application/ld+json",
  children: JSON.stringify({ "@context": "https://schema.org", ...data }),
});

// The standard set of tags for a page: title, description, canonical address
// and the share card.
export function pageMeta({ title, description, path }: { title: string; description: string; path: string }) {
  const url = `${SITE_URL}${path}`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      ...(SITE_URL ? [{ property: "og:url", content: url }] : []),
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: SITE_URL ? [{ rel: "canonical", href: url }] : [],
  };
}

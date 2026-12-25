import { SITE } from "@/lib/site";

const BRAND = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: SITE.name,
      alternateName: ["MONO", "MONO H.S", "monobyhs.com"],
      url: `${SITE.url}/`,
      publisher: { "@id": `${SITE.url}/#brand` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE.url}/#brand`,
      name: SITE.name,
      description: SITE.description,
      url: `${SITE.url}/`,
      logo: `${SITE.url}/apple-icon.png`,
      email: SITE.email,
      sameAs: [SITE.instagram.url],
    },
  ],
};

export function BrandData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(BRAND) }}
    />
  );
}

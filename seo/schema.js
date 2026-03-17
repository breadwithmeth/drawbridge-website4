const { baseUrl, cityNames, serviceNames } = require("../data/seoData");

function buildSchemas({ seo, city, service, faqItems, path }) {
  const cityLabel = city ? cityNames[city] || city : "Казахстан";
  const serviceLabel = service ? serviceNames[service] || service : "IT-услуги";

  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${baseUrl}/#organization`,
    name: "DRAWBRIDGE",
    url: baseUrl,
    logo: `${baseUrl}/images/logo.png`,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: "+7-705-481-0862",
      areaServed: "KZ",
      availableLanguage: ["ru", "en"]
    }
  };

  const localBusiness = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: `DRAWBRIDGE ${city ? `- ${cityLabel}` : ""}`.trim(),
    image: `${baseUrl}/images/logo.png`,
    url: `${baseUrl}${path}`,
    telephone: "+7-705-481-0862",
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      addressCountry: "KZ",
      addressLocality: city ? cityLabel : "Алматы"
    }
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: serviceLabel,
    provider: {
      "@type": "Organization",
      name: "DRAWBRIDGE"
    },
    areaServed: {
      "@type": "Country",
      name: "Kazakhstan"
    },
    description: seo.description,
    url: `${baseUrl}${path}`
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer
      }
    }))
  };

  return [organization, localBusiness, serviceSchema, faqSchema];
}

module.exports = {
  buildSchemas
};
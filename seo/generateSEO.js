const {
  baseUrl,
  cityNames,
  serviceNames,
  serviceDescriptions
} = require("../data/seoData");

function capitalizeSlug(slug) {
  return (slug || "")
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function generateSEO({ city, service, path = "/" }) {
  const cityLabel = city ? cityNames[city] || capitalizeSlug(city) : "Казахстан";
  const serviceLabel = service
    ? serviceNames[service] || capitalizeSlug(service)
    : "IT-услуги";
  const serviceText = service
    ? serviceDescriptions[service] || "Профессиональные IT-услуги для бизнеса."
    : "Разработка сайтов, CRM, AI и автоматизация для бизнеса.";

  const title = city
    ? `${serviceLabel} в ${cityLabel} | DRAWBRIDGE`
    : `${serviceLabel} в Казахстане | DRAWBRIDGE`;

  const description = city
    ? `${serviceLabel} в ${cityLabel}. ${serviceText} Лидогенерация, внедрение и поддержка под ключ.`
    : `${serviceLabel} в Казахстане. ${serviceText} Работаем с компаниями в Алматы, Астане, Павлодаре и других городах.`;

  const h1 = city
    ? `${serviceLabel} в ${cityLabel}`
    : `${serviceLabel} в Казахстане`;

  const canonical = `${baseUrl}${path}`;

  const keywords = [
    "разработка по казахстан",
    "it компания алматы",
    `${serviceLabel.toLowerCase()} казахстан`,
    city ? `${serviceLabel.toLowerCase()} ${cityLabel.toLowerCase()}` : null,
    "веб разработка казахстан",
    "crm внедрение казахстан",
    "ai автоматизация казахстан"
  ]
    .filter(Boolean)
    .join(", ");

  return {
    title,
    description,
    keywords,
    h1,
    canonical,
    og: {
      title,
      description,
      url: canonical,
      image: `${baseUrl}/images/og-default.jpg`,
      type: "website"
    }
  };
}

module.exports = {
  generateSEO
};
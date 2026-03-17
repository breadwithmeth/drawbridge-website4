const express = require("express");
const { generateSEO } = require("../seo/generateSEO");
const { buildSchemas } = require("../seo/schema");
const { faqItems } = require("../data/content");
const {
  cities,
  cityNames,
  services,
  serviceNames,
  serviceDescriptions
} = require("../data/seoData");

const router = express.Router();

function buildLinks(currentCity, currentService) {
  return {
    serviceLinks: services.map((service) => ({
      slug: service,
      label: serviceNames[service],
      href: currentCity
        ? `/city/${currentCity}/${service}`
        : `/services/${service}`,
      isActive: currentService === service
    })),
    cityLinks: cities.map((city) => ({
      slug: city,
      label: cityNames[city],
      href: currentService
        ? `/city/${city}/${currentService}`
        : `/city/${city}/web-development`,
      isActive: currentCity === city
    }))
  };
}

function renderLanding(req, res, { city = null, service = null, path }) {
  const seo = generateSEO({ city, service, path });
  const schemas = buildSchemas({ seo, city, service, faqItems, path });

  const breadcrumbs = [
    { name: "Главная", url: "/" },
    city ? { name: cityNames[city], url: `/city/${city}` } : null,
    service
      ? {
          name: serviceNames[service],
          url: city ? `/city/${city}/${service}` : `/services/${service}`
        }
      : null
  ].filter(Boolean);

  const links = buildLinks(city, service);

  res.render("page", {
    seo,
    city,
    service,
    cityLabel: city ? cityNames[city] : "Казахстан",
    serviceLabel: service ? serviceNames[service] : "IT-услуги",
    serviceDescription: service
      ? serviceDescriptions[service]
      : "Разработка сайтов, CRM, AI и автоматизация для роста бизнеса.",
    breadcrumbs,
    faqItems,
    schemas,
    links
  });
}

router.get("/", (req, res) => {
  renderLanding(req, res, { path: "/", city: null, service: "web-development" });
});

router.get("/services/:service", (req, res, next) => {
  const { service } = req.params;
  if (!services.includes(service)) {
    return next();
  }

  renderLanding(req, res, {
    city: null,
    service,
    path: `/services/${service}`
  });
});

router.get("/city/:city/:service", (req, res, next) => {
  const { city, service } = req.params;

  if (!cities.includes(city) || !services.includes(service)) {
    return next();
  }

  renderLanding(req, res, {
    city,
    service,
    path: `/city/${city}/${service}`
  });
});

module.exports = router;
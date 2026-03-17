const express = require("express");
const { baseUrl, cities, services } = require("../data/seoData");

const router = express.Router();

function buildAllRoutes() {
  const routes = ["/", ...services.map((service) => `/services/${service}`)];

  for (const city of cities) {
    for (const service of services) {
      routes.push(`/city/${city}/${service}`);
    }
  }

  return routes;
}

function buildSitemapXml() {
  const urls = buildAllRoutes()
    .map((route) => {
      const loc = `${baseUrl}${route}`;
      return `  <url><loc>${loc}</loc><changefreq>weekly</changefreq><priority>${route === "/" ? "1.0" : "0.8"}</priority></url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}

router.get("/robots.txt", (req, res) => {
  const content = `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml`;
  res.type("text/plain").send(content);
});

router.get("/sitemap.xml", (req, res) => {
  res.type("application/xml").send(buildSitemapXml());
});

module.exports = router;
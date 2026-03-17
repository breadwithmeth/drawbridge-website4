const path = require("path");
const express = require("express");
const compression = require("compression");

const pagesRouter = require("./routes/pages");
const systemRouter = require("./routes/system");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", [
  path.join(__dirname, "views"),
  path.join(__dirname, "templates")
]);

app.use(compression());

app.use(
  express.static(path.join(__dirname, "public"), {
    maxAge: "1h",
    etag: true,
    lastModified: true,
    immutable: false
  })
);

const pageCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

app.use((req, res, next) => {
  if (req.method !== "GET" || req.path.startsWith("/api")) {
    return next();
  }

  const cached = pageCache.get(req.originalUrl);
  if (cached && Date.now() - cached.createdAt < CACHE_TTL_MS) {
    res.set("X-Cache", "HIT");
    return res.send(cached.html);
  }

  const originalRender = res.render.bind(res);
  res.render = (view, options = {}, callback) => {
    return originalRender(view, options, (err, html) => {
      if (err) {
        return next(err);
      }

      pageCache.set(req.originalUrl, {
        html,
        createdAt: Date.now()
      });

      res.set("X-Cache", "MISS");
      return res.send(html);
    });
  };

  next();
});

app.use(systemRouter);
app.use(pagesRouter);

app.use((req, res) => {
  res.status(404).render("page", {
    seo: {
      title: "Страница не найдена | DRAWBRIDGE",
      description: "Страница не найдена.",
      h1: "404 - Страница не найдена",
      canonical: "https://drawbridge.kz/404",
      og: {
        title: "Страница не найдена | DRAWBRIDGE",
        description: "Страница не найдена.",
        url: "https://drawbridge.kz/404",
        image: "https://drawbridge.kz/images/og-default.jpg",
        type: "website"
      }
    },
    city: null,
    service: null,
    cityLabel: "Казахстан",
    serviceLabel: "IT-услуги",
    serviceDescription: "",
    breadcrumbs: [
      { name: "Главная", url: "/" },
      { name: "404", url: "/404" }
    ],
    faqItems: [],
    schemas: [],
    links: { serviceLinks: [], cityLinks: [] }
  });
});

app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
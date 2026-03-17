const cities = ["almaty", "astana", "pavlodar"];

const cityNames = {
  almaty: "Алматы",
  astana: "Астана",
  pavlodar: "Павлодар"
};

const services = ["web-development", "crm", "ai"];

const serviceNames = {
  "web-development": "Разработка сайтов",
  crm: "Внедрение CRM",
  ai: "AI и автоматизация"
};

const serviceDescriptions = {
  "web-development": "Создаем SEO-оптимизированные сайты и веб-платформы для бизнеса в Казахстане.",
  crm: "Внедряем CRM-системы для роста продаж, аналитики и автоматизации процессов.",
  ai: "Разрабатываем AI-решения и автоматизацию для снижения затрат и ускорения операций."
};

const baseUrl = "https://drawbridge.kz";

module.exports = {
  baseUrl,
  cities,
  cityNames,
  services,
  serviceNames,
  serviceDescriptions
};
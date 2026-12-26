import raw from "./data/catalog.json";
import guides from "./data/projectGuides.json";
export const ROLES = raw.map((role) => ({ ...role, projects: guides[role.id] || role.projects }));
export const roleById = (id) => ROLES.find((role) => role.id === id);
export const duration = (role) =>
  role.modules.reduce((sum, module) => sum + module.hours, 0);
export const categories = [
  "All paths",
  ...new Set(ROLES.map((r) => r.category)),
];
export const totals = {
  roles: ROLES.length,
  modules: ROLES.reduce((n, r) => n + r.modules.length, 0),
  projects: ROLES.reduce((n, r) => n + r.projects.length, 0),
};
export const categoryCopy = {
  Development: "Build software, websites, apps and digital systems.",
  Data: "Work with data, analytics and machine intelligence.",
  "Cloud & Infrastructure": "Deploy, connect and keep services reliable.",
  Security: "Protect systems and manage digital risk.",
  Design: "Create accessible, useful product experiences.",
  "Quality & Product":
    "Improve product outcomes, software quality and operations.",
};

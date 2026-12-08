/* Show / hide settings for every page and section of the public website.
   Values live in the normal CMS text store under keys like
   "vis.placements.impact" ("hidden" or "visible") and "vis.placements.__page". */

export const VIS_PAGES = [
  {
    id: "home", label: "Home", path: "/", canHidePage: false,
    sections: [
      { id: "hero", label: "Hero banner" },
      { id: "features", label: "Feature cards" },
      { id: "journey", label: "Career journey" },
      { id: "courses", label: "Featured courses" },
      { id: "testimonials", label: "Student testimonials" },
      { id: "mentors", label: "Mentors" },
      { id: "videos", label: "Campus life videos" },
      { id: "insights", label: "Career insights & stories" },
      { id: "admission", label: "Admission call-to-action banner" },
    ],
  },
  {
    id: "about", label: "About", path: "/about", canHidePage: true,
    sections: [
      { id: "hero", label: "Hero banner" },
      { id: "mission", label: "Mission & Vision" },
      { id: "approach", label: "Curriculum / approach" },
    ],
  },
  {
    id: "courses", label: "Courses (and course detail pages)", path: "/courses", canHidePage: true,
    sections: [
      { id: "hero", label: "Hero banner" },
      { id: "list", label: "Course list" },
      { id: "employer", label: "Zeakus standard / employer cards" },
      { id: "cta", label: "Free profile evaluation banner" },
    ],
  },
  {
    id: "placements", label: "Placements", path: "/placements", canHidePage: true,
    sections: [
      { id: "hero", label: "Hero banner" },
      { id: "impact", label: "Career Impact at a Glance (stat cards)", defaultHidden: true },
      { id: "partners", label: "Our Trusted Hiring Partners" },
      { id: "alumni", label: "Placed Achievers" },
      { id: "pathway", label: "4-Step Career Pathway & employer banner" },
    ],
  },
  {
    id: "gallery", label: "Gallery", path: "/gallery", canHidePage: true,
    sections: [
      { id: "hero", label: "Hero banner" },
      { id: "list", label: "Gallery photos" },
    ],
  },
  {
    id: "blogs", label: "Blogs (and blog article pages)", path: "/blogs", canHidePage: true,
    sections: [
      { id: "hero", label: "Hero banner" },
      { id: "list", label: "Blog list" },
    ],
  },
  {
    id: "contact", label: "Contact Us", path: "/contact", canHidePage: true,
    sections: [
      { id: "hero", label: "Hero banner & enquiry form" },
      { id: "campus", label: "Campuses & desks" },
      { id: "helpline", label: "Specialized helplines" },
    ],
  },
  {
    id: "careers", label: "Careers", path: "/careers", canHidePage: true,
    sections: [
      { id: "hero", label: "Hero banner" },
      { id: "roles", label: "Who we look for" },
      { id: "openings", label: "Current openings banner" },
    ],
  },
  {
    id: "hire", label: "Hire Our Graduates", path: "/hire", canHidePage: true,
    sections: [
      { id: "hero", label: "Hero banner" },
      { id: "features", label: "Hiring benefits" },
      { id: "cta", label: "Interested in hiring banner" },
    ],
  },
  { id: "privacy", label: "Privacy Policy", path: "/privacy", canHidePage: true, sections: [] },
  { id: "terms", label: "Terms of Service", path: "/terms", canHidePage: true, sections: [] },
  { id: "refund-policy", label: "Refund Policy", path: "/refund-policy", canHidePage: true, sections: [] },
];

export const visKey = (page, section = "__page") => `vis.${page}.${section}`;

export const VIS_DEFAULT_HIDDEN = {};
VIS_PAGES.forEach((p) =>
  p.sections.forEach((s) => {
    if (s.defaultHidden) VIS_DEFAULT_HIDDEN[visKey(p.id, s.id)] = true;
  })
);

/** Pure helper: is this page/section hidden given the saved texts? */
export function isHiddenIn(texts, page, section = "__page") {
  const key = visKey(page, section);
  const v = texts?.[key];
  if (v === "hidden") return true;
  if (v === "visible") return false;
  return !!VIS_DEFAULT_HIDDEN[key];
}

export const PATH_TO_PAGE = Object.fromEntries(VIS_PAGES.map((p) => [p.path, p.id]));

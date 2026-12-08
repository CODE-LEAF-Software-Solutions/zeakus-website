export const SITE = {
  name: "ZEAKUS INSTITUTION",
  brandShort: "Zeakus Institution",
  phone1: "+91 82818 65244",
  phone2: "+91 79941 99902",
  whatsapp: "917994199902",
  whatsappAdmissions: "918281865244",
  email:
    import.meta.env?.VITE_CONTACT_EMAIL ||
    (typeof process !== "undefined" && process.env?.VITE_CONTACT_EMAIL) ||
    "zeakusinstitution@gmail.com",
  address:
    "No. 39, Jawaharlal Nehru Stadium, Kaloor, Ernakulam, Kochi, Kerala – 682017",
  instagram: "https://instagram.com/zeakus_institution",
  facebook: "",
};

const TBC = "To be confirmed";

export const COURSES = [
  {
    slug: "hr-management",
    title: "Human Resource Management (HRM)",
    cat: "HR",
    duration: "3 months training + 3 months internship (subject to confirmation)",
    mode: "Offline",
    img: "/images/course-hrm.webp",
    short:
      "Learn HR fundamentals, recruitment concepts and day-to-day HR operations with practical training.",
    overview:
      "A practical programme covering the HR function end to end, from hiring concepts to employee management, with hands-on exercises.",
    objectives: [
      "Understand core HR functions",
      "Learn recruitment and selection concepts",
      "Handle HR operations and records",
      "Manage employee relations confidently",
    ],
    who: "Graduates, HR aspirants, career changers and working professionals moving into HR.",
    syllabus: [
      [
        "HR Fundamentals",
        "Role of HR, HR functions, HR policies, organisational structure",
      ],
      [
        "Recruitment & Selection Concepts",
        "Manpower planning, sourcing, screening, interviewing, selection, onboarding",
      ],
      [
        "HR Operations & Documentation",
        "Attendance and leave, employee records, HR letters and documentation",
      ],
      [
        "Employee Management & Relations",
        "Employee engagement, performance basics, grievance handling, discipline",
      ],
      [
        "Practical HR Training & Case Work",
        "Hands-on exercises, case studies, mock HR tasks",
      ],
    ],
    outcomes: [
      "Confidence in core HR processes",
      "Practical exposure through internship",
      "Career guidance and placement assistance",
    ],
    benefits: [
      "Practical, hands-on HR training",
      "3-month internship following the training (subject to confirmation)",
      "Career guidance and placement assistance",
    ],
    faqs: [
      [
        "Is an internship included?",
        "Planned as a 3-month internship after training, subject to confirmation.",
      ],
    ],
  },
  {
    slug: "indian-uae-payroll-management",
    title: "Indian & UAE Payroll Management",
    cat: "Payroll",
    duration: TBC,
    mode: "Offline",
    img: "/images/course-payroll.webp",
    short:
      "Master Indian and UAE payroll including PF, ESI, TDS, gratuity and WPS.",
    overview:
      "Covers payroll processing for India and the UAE with statutory compliance and labour law fundamentals.",
    objectives: [
      "Process payroll for India and UAE",
      "Apply PF, ESI and TDS rules",
      "Understand gratuity and WPS",
      "Learn labour law basics",
    ],
    who: "Accounts and HR staff, graduates and anyone targeting payroll roles.",
    syllabus: [
      [
        "Indian Payroll Structure",
        "Salary components, earnings and deductions, payslips",
      ],
      ["PF and ESI", "Registration, contributions, returns, compliance"],
      [
        "TDS on Salary",
        "TDS basics, salary tax computation, deposits and returns",
      ],
      ["Gratuity", "Eligibility, calculation, payment"],
      [
        "UAE Payroll & WPS",
        "UAE salary structure, Wage Protection System, end-of-service basics",
      ],
      [
        "Labour Law Fundamentals",
        "Key labour law concepts relevant to payroll",
      ],
    ],
    outcomes: [
      "Accurate payroll processing skills",
      "Compliance awareness",
      "Practical payroll exercises",
    ],
    benefits: [
      "Practical, hands-on training",
      "Career guidance and placement assistance",
    ],
    faqs: [
      [
        "Are both countries covered?",
        "Yes, Indian and UAE payroll are both included.",
      ],
    ],
  },
  {
    slug: "gcc-accounting",
    title: "GCC Accounting",
    cat: "Accounting",
    duration: TBC,
    mode: "Offline",
    img: "/images/course-accounting.webp",
    short:
      "Practical GCC accounting with VAT, corporate tax and financial reporting.",
    overview:
      "Hands-on accounting training aligned to GCC practice, including VAT and corporate tax.",
    objectives: [
      "Practise GCC accounting",
      "Understand VAT and corporate tax",
      "Prepare financial reports",
    ],
    who: "Commerce graduates, accountants and job seekers aiming at GCC accounting roles.",
    syllabus: [
      [
        "GCC Accounting Basics",
        "Accounting principles, bookkeeping, ledgers, trial balance",
      ],
      ["VAT", "VAT concepts, registration, invoicing, returns"],
      ["Corporate Tax", "Corporate tax basics and compliance overview"],
      ["Practical Accounting", "Hands-on entries and case exercises"],
      ["Financial Reporting", "Preparing financial statements and reports"],
    ],
    outcomes: [
      "Job-ready accounting practice",
      "VAT and tax understanding",
      "Report preparation skills",
    ],
    benefits: [
      "Practical, hands-on training",
      "Career guidance and placement assistance",
    ],
    faqs: [["Is software training included?", `Details: ${TBC}.`]],
  },
  {
    slug: "gcc-pharmacy-licensing",
    title: "GCC Pharmacy Licensing Preparation",
    cat: "Pharmacy",
    duration: TBC,
    mode: "Online & Offline",
    img: "/images/course-pharmacy.webp",
    short:
      "Subject-based exam preparation with guidance and practice assessments for GCC pharmacy licensing.",
    overview:
      "Structured preparation for pharmacy licensing examinations with subject-wise classes and mock assessments.",
    objectives: [
      "Cover exam subjects systematically",
      "Practise with assessments",
      "Receive exam guidance",
    ],
    who: "Pharmacy graduates and professionals preparing for GCC licensing exams.",
    syllabus: [
      [
        "Subject-based Training",
        "Core pharmacy subjects for licensing exams",
      ],
      [
        "Exam Guidance & Strategy",
        "Exam pattern, study planning, time management",
      ],
      ["Practice Assessments", "Mock tests with review"],
      ["Revision Sessions", "Topic-wise revision"],
    ],
    outcomes: [
      "Exam readiness",
      "Familiarity with exam pattern",
      "Confidence through mock tests",
    ],
    benefits: [
      "Mock tests and exam-pattern practice",
      "Guidance for licensing exam preparation",
    ],
    faqs: [["Which exams are covered?", `Exam details: ${TBC}.`]],
  },
];

export const BLOGS = [
  {
    slug: "how-to-start-a-career-in-human-resources",
    title: "How to Start a Career in Human Resources",
    cat: "HR Management",
    img: "/images/hrm.webp",
    excerpt:
      "A beginner-friendly look at the skills and first steps for an HR career.",
    body: [
      "Human resources blends people skills with process knowledge.",
      "Start by learning recruitment, documentation and employee relations basics.",
      "Practical exposure through internships adds real confidence.",
    ],
    date: "2026-10-01",
    read: "2 min read",
  },
  {
    slug: "payroll-basics-india-vs-uae",
    title: "Payroll Basics: India vs UAE",
    cat: "Payroll Management",
    img: "/images/payroll.webp",
    excerpt:
      "Key differences between Indian statutory payroll and UAE WPS-based payroll.",
    body: [
      "Indian payroll involves PF, ESI and TDS.",
      "UAE payroll revolves around WPS and end-of-service benefits.",
      "Understanding both widens career options.",
    ],
    date: "2026-10-10",
    read: "2 min read",
  },
  {
    slug: "preparing-for-pharmacy-licensing-exams",
    title: "Preparing for Pharmacy Licensing Exams",
    cat: "Career Guidance",
    img: "/images/pharmacy.webp",
    excerpt: "Study planning tips for licensing exam candidates.",
    body: [
      "Build a subject-wise plan.",
      "Practise regularly with mock assessments.",
      "Review weak areas before the exam.",
    ],
    date: "2026-10-20",
    read: "1 min read",
  },
];

export const GALLERY_ITEMS = [
  {
    title: "Classroom session",
    cat: "Classroom",
    img: "/images/classroom.webp",
  },
  {
    title: "Campus",
    cat: "Campus",
    img: "/images/campus.webp",
  },
  {
    title: "Practical training lab",
    cat: "Training",
    img: "/images/about-labs.webp",
  },
  {
    title: "Learning at ZEAKUS",
    cat: "Classroom",
    img: "/images/about-hero.webp",
  },
  {
    title: "Career guidance",
    cat: "Workshops",
    img: "/images/placement-hero.webp",
  },
  {
    title: "Student story",
    cat: "Events",
    img: "/images/story-1.webp",
  },
  {
    title: "Campus Life & Cultural Fest",
    cat: "Events",
    img: "/images/video-3.webp",
  },
  {
    title: "The Z Podcast Studio",
    cat: "Workshops",
    img: "/images/video-1.webp",
  },
  {
    title: "Class of 2026 Spotlight",
    cat: "Campus",
    img: "/images/video-2.webp",
  },
];

export const HIRE_DATA = {
  intro:
    "Connect with our graduates who bring fresh perspectives and practical skills to your organisation.",
  contact:
    "If you have questions or would like to learn more about hiring our graduates, reach out to us.",
  features: [
    [
      "Industry-Ready Talent",
      "Graduates trained through practical, hands-on programmes.",
    ],
    [
      "Specialised Skills",
      "Training in HR, payroll, GCC accounting and pharmacy licensing.",
    ],
    [
      "Ongoing Support",
      "Continued coordination from our team during the hiring process.",
    ],
  ],
};

export const CAREERS_DATA = {
  intro:
    "Work with us as a trainer or team member and help students build their careers.",
  roles: [
    [
      "Trainers",
      "Industry professionals in HR, payroll, GCC accounting or pharmacy licensing who enjoy mentoring.",
    ],
    [
      "Team Members",
      "Counselling, admissions and student-support roles, when available.",
    ],
  ],
  openings:
    "There are no open positions right now. You can still send your details and we will contact you when a suitable role opens.",
};

const DRAFT_NOTE =
  "Draft wording – to be replaced with the institution's approved text.";

/* Policy pages are edited as one block of text: a "## Heading" line followed by
   its paragraph, with a blank line between sections. */
export const policyDefaultBody = (policy) =>
  policy.sections.map(([title, text]) => `## ${title}\n${text}`).join("\n\n");

export const POLICIES = {
  privacy: {
    title: "Privacy Policy",
    note: DRAFT_NOTE,
    sections: [
      [
        "Information we collect",
        "Name, phone number, email and the message you submit through our enquiry and contact forms.",
      ],
      [
        "How we use it",
        "To respond to your enquiry, share course information and support your admission.",
      ],
      [
        "Sharing",
        "We do not sell personal information. Details of any sharing will be confirmed in the final policy.",
      ],
      ["Contact", "For privacy questions, write to {email}."],
    ],
  },
  terms: {
    title: "Terms of Service",
    note: DRAFT_NOTE,
    sections: [
      [
        "Use of this website",
        "Course information, batch dates and fees are subject to change and are confirmed during admission.",
      ],
      [
        "Admissions and fees",
        "Admissions and payments are governed by our Refund & Cancellation Policy.",
      ],
      [
        "Placement and certification",
        "Placement assistance and career guidance are provided. Certification details are confirmed by the institution.",
      ],
    ],
  },
  "refund-policy": {
    title: "Refund & Cancellation Policy",
    note: "Draft wording – to be confirmed by ZEAKUS management.",
    sections: [
      [
        "Cancellation Policy",
        "Students who are not satisfied may request cancellation of their admission by emailing {email}. Cancellation requests are processed as an admission cancellation only and are not a request for refund.",
      ],
      [
        "Refund Policy",
        "Course fees and admission fees, once paid, are shown here as non-refundable (draft – to be confirmed).",
      ],
    ],
  },
};

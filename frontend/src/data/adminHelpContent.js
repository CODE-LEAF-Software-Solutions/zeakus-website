/* ====================================================================
   Zeakus Institution — Admin Help Centre Content
   Stored separately from UI components for easy updates.
   Written in plain, non-technical English matching actual CMS controls.
   ==================================================================== */

export const HELP_TOPICS = [
  {
    id: "getting-started",
    label: "Getting Started",
    badge: "Start Here",
    sectionKeys: [],
    purpose:
      "Learn how the ZEAKUS admin panel works so you can safely update text, photos, courses, and leads without touching any code.",
    steps: [
      "Pick a page from the dark purple menu on the left (on mobile, tap the ☰ menu button at the top left).",
      "Use the tabs at the top of that page (for example: Backgrounds & Images, Page Text & Reviews, Mentors) to switch between sub-parts of that page.",
      "Use the 'Show / Hide ... Sections' bar at the top of any page (or the switch inside a section header) to show or hide an entire page or individual sections immediately — with built-in Undo / Redo.",
      "For lists like Courses or Blogs, click '+ Add ...' to create a new item, or click 'Edit' beside an existing item.",
      "Watch the status badge: 'Unsaved changes' means your edits are only in your screen preview. Nothing changes on the public website until you click 'Save changes'.",
      "Use the 'Undo' and 'Redo' buttons on any text editor, image slot, item form, or visibility bar to step backward or forward through your edits without modifying saved content.",
      "After saving, click 'View website ↗' at the bottom left to preview the live site in a new tab.",
    ],
    fields: [
      {
        name: "Inline Show / Hide switches",
        detail:
          "Available directly on each page and in section headers so you can temporarily hide any section (or a whole page) from visitors without deleting content. Includes Undo / Redo.",
      },
      {
        name: "Unsaved changes pill & navigation guard",
        detail:
          "If you edit a field and try to switch pages, tabs, Cancel, or Sign out before saving, a popup warns you so edits are not lost by accident.",
      },
      {
        name: "Undo & Redo",
        detail:
          "Multi-step history lets you step back through text edits, repeatable lines, and image/video selections — and Redo if you change your mind — with zero server calls until you click Save.",
      },
      {
        name: "Published on website & Order",
        detail:
          "Smaller Order numbers (0, 1, 2) appear first. Unchecking 'Published on website' hides the item from visitors while keeping it safely stored in admin.",
      },
    ],
    mediaRequirements:
      "Image uploads accept image files up to 12 MB. Video uploads accept MP4, WebM, or QuickTime files up to 80 MB. You can also paste an existing /images/... or /videos/... path or full URL.",
    publishSteps: [
      "Check your spelling and previews inside the form.",
      "Ensure 'Published on website' is ticked if visitors should see the item immediately.",
      "Click the purple 'Save changes' (or 'Add ...') button. Wait for the green confirmation banner before leaving.",
      "Go to Header, Footer & Contact → Backup (Export / Import) → 'Export cms-config.json' anytime to download an offline backup of your CMS configuration.",
    ],
    commonMistakes: [
      {
        mistake: "Closing the browser or switching tabs right after typing without clicking 'Save changes'.",
        fix: "Wait for the 'Unsaved changes' badge to become 'All changes saved' or see the green saved notice after clicking 'Save changes'.",
      },
      {
        mistake: "Deleting an item permanently when you only wanted to hide a section for a week.",
        fix: "Use the inline 'Show / Hide' switch on the page bar or uncheck 'Published on website' on an individual item instead of deleting.",
      },
    ],
    safetyTips: [
      "Enquiries and Demo bookings are never wiped when you click Undo, Redo, or toggle Show / Hide.",
      "Test edits safely: type changes, review them, and click 'Undo' to step back whenever practicing.",
      "Always leave 'Support' contact details unchanged unless the institute's official phone/email actually changes.",
    ],
  },
  {
    id: "home",
    label: "Home Page",
    badge: "Hero, Videos & Mentors",
    sectionKeys: ["home"],
    purpose:
      "Manage everything visitors see first on the homepage: hero graphics and text, highlight cards, Voices of Achievers video stories, Faculty Mentors, Campus Life videos, and Career Insights videos.",
    steps: [
      "Open 'Home Page' in the left sidebar.",
      "Use the 'Show / Hide Home Page Sections' bar at the top to toggle Hero, Features, Testimonials, Mentors, Campus Life Videos, Career Insights, or Admission CTA on or off.",
      "Use 'Backgrounds & Images' to update Desktop & Mobile Hero Background Graphics, Hero Student cutouts, or Career Journey Campus Photo.",
      "Use 'Page Text & Reviews' to edit hero headlines, buttons, review scores, hero testimonial quote, admission CTA copy, and stat numbers.",
      "Use 'Hero Highlights', 'Voices of Achievers', 'Mentors', 'Campus Life Videos', or 'Career Insights Videos' to manage lists and hide/publish items.",
    ],
    fields: [
      {
        name: "Wide Featured Card (Campus Life Videos)",
        detail:
          "Tick this checkbox only on the highlighted card you want stretched across the wide bottom row.",
      },
      {
        name: "Tags (comma-separated) on Mentors",
        detail:
          "Separate skill tags with commas (example: SHRM, UAE Labour Law, Payroll) to display clean badges.",
      },
      {
        name: "Poster Thumbnail / Cover Photo & Video File",
        detail:
          "Both an image thumbnail and a video file are required when adding or editing testimonial and showcase videos.",
      },
    ],
    mediaRequirements:
      "Images: up to 12 MB (use transparent portraits if replacing Left/Right Hero Student cutouts so backgrounds blend neatly). Videos: MP4, WebM, or QuickTime up to 80 MB.",
    publishSteps: [
      "Inside Backgrounds & Images or Page Text & Reviews, click 'Save changes' after editing.",
      "On list tabs (Highlights, Mentors, Videos), click 'Save changes' inside the item form, or use 'Publish' / 'Hide' directly in the list row.",
      "Click 'View website ↗' and refresh the homepage to inspect desktop and mobile spacing.",
    ],
    commonMistakes: [
      {
        mistake: "Hero headline wraps awkwardly onto too many lines.",
        fix: "Keep 'Hero Headline — Line 1' and 'Highlight Line' concise (2–4 words each), matching the original rhythm.",
      },
      {
        mistake: "A new video fails to save.",
        fix: "Ensure BOTH the Cover Photo / Poster Thumbnail and the Video File are selected (both are marked with * required) and the video is under 80 MB.",
      },
    ],
    safetyTips: [
      "Click 'Undo' if you picked the wrong photo or edited hero text by mistake before saving.",
      "Use the inline Show / Hide switch or 'Hide' on an item to pause showing content temporarily without deleting it.",
    ],
  },
  {
    id: "about",
    label: "About Page",
    badge: "Text, Stats & Pillars",
    sectionKeys: ["about"],
    purpose:
      "Update the About Us hero campus photo and caption, Mission & Vision wording, the 4 institutional statistics cards, and the interactive 'Our Approach' pillar tabs.",
    steps: [
      "Open 'About Page' from the sidebar.",
      "In 'Banner Photo', click 'Edit' or 'Customise' on 'About Hero Campus Photo' to update the image, small eyebrow label, or caption title.",
      "In 'Page Text', edit About Hero headings, Mission & Vision cards, Approach intro, or bottom banner copy.",
      "In 'Statistics', update the 4 number cards (Metric Number, Label, Description, and Dark Ink or Brand Purple color style).",
      "In 'Approach Pillars', edit pillar tabs including Bullet Features (one bullet per line) and optional Panel Photo.",
    ],
    fields: [
      {
        name: "Metric Number & Color Style (Statistics)",
        detail:
          "Enter concise figures like '12,000+' or '94%' in Metric Number and pick 'Dark Ink' or 'Brand Purple' for visual contrast.",
      },
      {
        name: "Bullet Features (Approach Pillars)",
        detail:
          "Type one bullet feature per line (press Enter for each new bullet point).",
      },
      {
        name: "Tab Number & Short Tab Title",
        detail:
          "Appears in the pillar selector tab (for example: 'PILLAR 01'). Keep Short Tab Title brief so tabs stay on one row.",
      },
    ],
    mediaRequirements:
      "Banner Photo and Pillar Panel Photos accept image files up to 12 MB. Use horizontal/landscape campus photos for the About Hero banner.",
    publishSteps: [
      "Click 'Save changes' in the tab or item form you edited.",
      "Wait for the green confirmation notice, then visit /about via 'View website ↗'.",
    ],
    commonMistakes: [
      {
        mistake: "All bullet features merged into a single paragraph on the website.",
        fix: "Put each bullet point on its own separate line in 'Bullet Features' instead of using commas.",
      },
      {
        mistake: "Edited Page Text disappeared after clicking another tab.",
        fix: "Save your text edits before switching tabs; if unsaved, confirm 'Keep editing' when prompted.",
      },
    ],
    safetyTips: [
      "Keep Statistics limited to the 4 key metrics so the 4-card grid stays balanced.",
      "Use 'Undo' and 'Redo' to compare or revert wording changes safely before clicking 'Save changes'.",
    ],
  },
  {
    id: "courses",
    label: "Courses Page",
    badge: "Programs & Syllabus",
    sectionKeys: ["courses"],
    purpose:
      "Create, edit, reorder, hide, or publish training programs. Course updates automatically sync across Featured Courses on the Homepage, /courses, course detail pages, Footer links, and Enquiry/Demo course dropdowns.",
    steps: [
      "Select 'Courses Page' from the sidebar.",
      "Use 'Show / Hide Courses & Course Detail Sections' at the top to toggle the main courses catalog OR individual Course Detail sections (Hero, Facts & About, Learning Objectives, Course Modules, Outcomes, Course Benefits, FAQs, Other Courses, Bottom CTA).",
      "Under 'Programs & Syllabus', click '+ Add course' to create a program or click 'Edit' beside an existing course.",
      "Fill in 'Course Card & Basics' (Title *, URL Slug *, Short Category Tag *, photo, summary, tags).",
      "Scroll to 'Full Course Detail Page' to add Learning Objectives, Curriculum Modules, Career Outcomes, Course Benefits, and FAQs.",
      "Under 'Publishing', set the numeric Order and confirm 'Published on website' is checked, then click 'Save changes'.",
      "Switch to the 'Page Text' tab if you want to edit headings or CTA wording on /courses.",
    ],
    fields: [
      {
        name: "URL Slug *",
        detail:
          "Web address name using lowercase letters and hyphens only — NO spaces (example: hr-management). Creates /courses/hr-management.",
      },
      {
        name: "Short Category Tag * & Filter Tab Category",
        detail:
          "Short Category Tag is the pill badge (e.g. HR, Payroll, Accounting, Pharmacy). Filter Tab Category groups the course on /courses (e.g. HR & Corporate).",
      },
      {
        name: "Skill Tags (comma-separated)",
        detail:
          "Separate tags with commas (example: SHRM Aligned, HRMS Tools, UAE Labour Law).",
      },
      {
        name: "Curriculum Modules (Title | Topics)",
        detail:
          "Enter one module per line using a vertical bar '|' between title and topics. Example: HR Fundamentals | Role of HR, policies, structure",
      },
      {
        name: "FAQs (Question | Answer)",
        detail:
          "Enter one FAQ per line using '|' between Question and Answer. Example: Is an internship included? | Yes, subject to confirmation.",
      },
      {
        name: "Learning Objectives & Career Outcomes",
        detail: "Enter one objective or outcome per line (press Enter after each line).",
      },
    ],
    mediaRequirements:
      "Course Card Photo accepts image files up to 12 MB (or paste an existing /images/... path). Click 'Remove photo' to remove an optional photo (and use 'Undo' if needed before saving).",
    publishSteps: [
      "Double-check URL Slug has no spaces and every Curriculum Module / FAQ line contains '|'.",
      "Ensure 'Published on website' is checked.",
      "Click 'Save changes' (or 'Add course') and wait for confirmation.",
    ],
    commonMistakes: [
      {
        mistake: "Curriculum Module or FAQ description is missing on the course page.",
        fix: "Make sure each line includes the '|' pipe character between the title/question and topics/answer.",
      },
      {
        mistake: "Course link gives Page Not Found or contains '%20'.",
        fix: "Remove spaces and uppercase letters from URL Slug; use lowercase words separated by hyphens (e.g. gcc-pharmacy-prep).",
      },
    ],
    safetyTips: [
      "Prefer unchecking 'Published on website' (or clicking 'Hide' in the list) instead of clicking 'Delete' for seasonal batches.",
      "If saving fails due to an internet drop, your form edits stay right on screen — click 'Save changes' again once reconnected.",
    ],
  },
  {
    id: "placements",
    label: "Placements Page",
    badge: "Partners & Alumni",
    sectionKeys: ["placements"],
    purpose:
      "Update the Placements hero banner, page copy, Trusted Hiring Partners tiles, Placed Achievers graduate showcase cards, and the 4-Step Career Pathway.",
    steps: [
      "Open 'Placements Page' from the sidebar.",
      "Use 'Hero Banner' to swap the wide graduate cohort banner image.",
      "Use 'Page Text' to edit headings for the Placements Hero, Career Pathway, and Employer Network CTA.",
      "Use 'Hiring Partners' to add or edit company names, text logo marks, category pills, and hex colors.",
      "Use 'Placed Achievers' to manage student placement cards (name, role, company & city, salary badge, quote, photo).",
      "Use 'Career Pathway Steps' to refine the 4 numbered steps and hover color themes.",
    ],
    fields: [
      {
        name: "Logo Text / Mark & Text Hex Color (Hiring Partners)",
        detail:
          "Enter the stylized display wordmark (e.g. Deloitte.) and an optional hex color code starting with '#' (e.g. #222222), plus Purple or Orange pill color.",
      },
      {
        name: "Graduate Photo (Placed Achievers)",
        detail:
          "Required portrait photo (*) displayed beside the graduate's quote and role.",
      },
      {
        name: "Hover Color Theme (Career Pathway Steps)",
        detail:
          "Choose Deep Purple, Violet, Warm Orange, or Dark Purple for each step card.",
      },
    ],
    mediaRequirements:
      "Images up to 12 MB. Use a wide landscape photo for the Placements Hero Banner and clear headshots for Placed Achievers.",
    publishSteps: [
      "Save changes inside each edited tab or record form.",
      "Preview /placements in a new tab to verify card alignment and contrast.",
    ],
    commonMistakes: [
      {
        mistake: "Partner card color looks broken or ignored.",
        fix: "Ensure 'Text Hex Color' includes the '#' symbol and 6 hex characters (e.g. #222222).",
      },
    ],
    safetyTips: [
      "Confirm graduate permission before publishing names, photos, and salary badges.",
      "Use 'Hide' instead of 'Delete' when rotating older placement stories out.",
    ],
  },
  {
    id: "gallery",
    label: "Gallery Page",
    badge: "Photos & Captions",
    sectionKeys: ["gallery"],
    purpose:
      "Add, organize, caption, reorder, hide, or remove campus photos shown on the /gallery page and lightbox viewer, plus the Gallery hero image and intro text.",
    steps: [
      "Click 'Gallery Page' in the left sidebar.",
      "On 'Gallery Photos', click '+ Add photo' to upload a new photo, or click 'Edit' on an existing item.",
      "Enter a clear Caption Title * and pick/type one of the Gallery Categories (Classroom, Campus, Training, Workshops, Events).",
      "Set 'Order' to control photo position (smaller numbers appear closer to the top) and keep 'Published on website' checked.",
      "To remove a photo from the website temporarily, click 'Hide'; to delete it permanently, click 'Delete' and confirm.",
      "Use the 'Hero Image' and 'Page Text' tabs to update the top banner and heading wording.",
    ],
    fields: [
      {
        name: "Caption Title *",
        detail: "Short description shown under the photo and inside the full-screen lightbox view.",
      },
      {
        name: "Category *",
        detail:
          "Use exact filter names so tabs work properly: Classroom, Campus, Training, Workshops, or Events.",
      },
      {
        name: "Order",
        detail: "Numeric display priority (0, 1, 2...). Smaller numbers appear first.",
      },
    ],
    mediaRequirements:
      "Accepts image files up to 12 MB (or an /images/... URL). A Photo is required (*) for every gallery entry.",
    publishSteps: [
      "Click 'Add photo' or 'Save changes' inside the photo form.",
      "Verify the 'Published' green badge appears on the row, or toggle 'Hide' / 'Publish' in the list.",
    ],
    commonMistakes: [
      {
        mistake: "A new photo doesn't appear under the expected filter tab.",
        fix: "Check spelling and capitalization of Category (must match Classroom, Campus, Training, Workshops, or Events).",
      },
      {
        mistake: "Uploading a huge phone photo is rejected.",
        fix: "Each image must be 12 MB or smaller; compress large camera files before uploading.",
      },
    ],
    safetyTips: [
      "Note: Gallery Photos require an image, so use 'Replace file' to swap an image cleanly rather than removing it.",
      "Use 'Undo' if you picked the wrong file or edited a caption before clicking 'Save changes', and click 'Hide' on a row to take a photo off the website without deleting it.",
    ],
  },
  {
    id: "blogs",
    label: "Blogs Page",
    badge: "Articles & Covers",
    sectionKeys: ["blogs"],
    purpose:
      "Write and publish Knowledge Centre articles (/blogs and /blogs/<slug>), update cover photos, and edit intro or CTA wording.",
    steps: [
      "Select 'Blogs Page' in the sidebar.",
      "On 'Blog Articles', click '+ Add article' or 'Edit' on an existing article.",
      "Fill in Article Title *, URL Slug * (no spaces), Category * (e.g. HR Management, Payroll Management, Career Guidance), and Publish Date *.",
      "Write a Short Excerpt and enter full Article Paragraphs (leave a blank line between paragraphs).",
      "Upload or link a Cover Photo * (required), set Order, tick 'Published on website', and click 'Save changes'.",
      "Use 'Hero Image' and 'Page Text' tabs to update the top feature photo and section copy.",
    ],
    fields: [
      {
        name: "URL Slug *",
        detail: "Lowercase hyphenated URL name without spaces (e.g. uae-payroll-checklist).",
      },
      {
        name: "Publish Date (YYYY-MM-DD) *",
        detail: "Enter date strictly as 4-digit year, month, day (example: 2026-12-03).",
      },
      {
        name: "Article Paragraphs",
        detail: "Press Enter TWICE (leave one empty line) to start a new paragraph.",
      },
      {
        name: "Cover Photo *",
        detail: "Required cover image for the article card and top of the reading page.",
      },
    ],
    mediaRequirements:
      "Cover Photo and Hero Image accept image files up to 12 MB (landscape photos work best for blog cards).",
    publishSteps: [
      "To save as a draft while writing, uncheck 'Published on website' before clicking 'Save changes'.",
      "When ready for students to read, check 'Published on website' (or click 'Publish' in the articles list).",
    ],
    commonMistakes: [
      {
        mistake: "All article text joins into one giant wall of text.",
        fix: "Leave one blank line (press Enter twice) between paragraphs in 'Article Paragraphs'. Single line breaks inside one paragraph are merged.",
      },
      {
        mistake: "Date does not format properly.",
        fix: "Use YYYY-MM-DD format (e.g. 2026-12-03), not DD/MM/YYYY.",
      },
    ],
    safetyTips: [
      "Untick 'Published on website' to draft long articles safely without showing half-finished text to visitors.",
      "Use 'Undo' and 'Redo' while drafting to move safely between edits without losing work.",
    ],
  },
  {
    id: "contact",
    label: "Contact Page",
    badge: "Campus & Helplines",
    sectionKeys: ["contact"],
    purpose:
      "Update the Contact Us hero campus photo and caption overlay, manage Specialized Helpline cards at the bottom of Contact Us, and edit page headings/form copy. (Main phone numbers and address live in Site-wide → Contact & Social.)",
    steps: [
      "Open 'Contact Page' from the left menu.",
      "Use 'Show / Hide Contact Page & Sections' at the top to toggle Contact Hero, Location Details, GET IN TOUCH Form, or Helplines.",
      "Under 'Campus Photo', click 'Edit' or 'Customise' on 'Contact Campus Photo' to change the campus image, Caption Title, or Caption Subtitle.",
      "Under 'Specialized Helplines', click '+ Add helpline' or 'Edit' to update Desk Title, Description, Phone Number *, WhatsApp URL, and Icon.",
      "Under 'Page Text & Enquiry Form', edit Contact Us headings, labels, form placeholders, button copy, or confirmation wording.",
      "To update the main header/footer phone numbers, email, WhatsApp, or campus address everywhere, open 'Header, Footer & Contact → Contact & WhatsApp'.",
    ],
    fields: [
      {
        name: "WhatsApp URL (Helplines)",
        detail: "Full link starting with https://wa.me/ followed by country code and number (digits only, no '+' or spaces, e.g. https://wa.me/918129108777).",
      },
      {
        name: "Phone Number * & Icon",
        detail: "Displayed on the support desk card alongside the selected icon (Admissions Cap, Headphones, Briefcase, or Phone).",
      },
    ],
    mediaRequirements:
      "Contact Campus Photo accepts image files up to 12 MB.",
    publishSteps: [
      "Click 'Save changes' inside the slot, helpline form, or Page Text bar.",
      "Visit /contact via 'View website ↗' and test clicking the phone/WhatsApp buttons.",
    ],
    commonMistakes: [
      {
        mistake: "Updated Contact Page Text, but Header and Footer phone numbers still show the old number.",
        fix: "Global phone numbers, email, WhatsApp, and campus address live under 'Header, Footer & Contact → Contact & WhatsApp'.",
      },
      {
        mistake: "WhatsApp link fails validation.",
        fix: "Include the full https:// prefix and digits only (example: https://wa.me/918129108777).",
      },
    ],
    safetyTips: [
      "Always verify live phone and WhatsApp links after editing helplines so prospective students never hit a broken link.",
    ],
  },
  {
    id: "enquiries",
    label: "Enquiries",
    badge: "Leads & Inbox",
    sectionKeys: ["leads"],
    purpose:
      "New website enquiries are delivered to enquiry@zeakusinstitution.com by email. This panel may show historical records created before the email-only workflow was enabled.",
    steps: [
      "For new enquiries, open the enquiry@zeakusinstitution.com Google Workspace inbox. Use the subject prefix to identify the form category. The Enquiries panel is retained for historical records only.",
      "Click 'Refresh' to fetch the newest student submissions.",
      "Older records may still show source and review-status badges. New website submissions are not added to this database list.",
      "To find a specific student, course, or keyword quickly, use your browser's Find shortcut (Ctrl+F on Windows / Cmd+F on Mac) or scan the source badge.",
      "Once a counselor calls or messages the student, click 'Mark Reviewed' (or 'Mark New' to reopen follow-up).",
    ],
    fields: [
      {
        name: "Source & Status Pill (e.g. ENQUIRY · NEW)",
        detail:
          "Shows where the form was submitted (ENQUIRY, POPUP, or DEMO) and whether staff have marked it REVIEWED.",
      },
      {
        name: "Student Contact Details",
        detail:
          "Displays Full Name, chosen Course, Phone, Email, preferred contact channel ('Via:'), preferred demo date ('Date:'), submission timestamp, and message.",
      },
    ],
    mediaRequirements:
      "No file uploads here. Leads are read-only student submissions from public forms.",
    publishSteps: [
      "Clicking 'Mark Reviewed' / 'Mark New' updates status immediately in the Django backend.",
      "There is intentionally no 'Reset' or bulk-delete tool in live mode so enquiries cannot be erased accidentally.",
    ],
    commonMistakes: [
      {
        mistake: "Expecting brand-new website enquiries to appear without refreshing.",
        fix: "New enquiries are sent to enquiry@zeakusinstitution.com. Refresh only to view historical database records.",
      },
      {
        mistake: "Confusing local preview mode with live database leads.",
        fix: "New enquiries are handled in the Google Workspace inbox. The Enquiries panel only contains historical records or old local preview data.",
      },
    ],
    safetyTips: [
      "Only click 'Delete' on clear spam/test submissions — deleting a lead asks once for confirmation and cannot be undone.",
      "Undo/Reset on content pages never modifies or removes student enquiry records.",
    ],
  },
  {
    id: "demo-bookings",
    label: "Demo Bookings",
    badge: "Demo Requests",
    sectionKeys: ["leads"],
    purpose:
      "Handle requests from prospective students who clicked 'Book a Demo' and chose a preferred demo date and contact method.",
    steps: [
      "Open 'Enquiries' in the left sidebar (Demo bookings appear in the unified leads inbox).",
      "Click 'Refresh' to load incoming requests.",
      "Look for cards carrying the 'DEMO' badge (for example: DEMO · NEW).",
      "Review the student's 'Course', 'Phone', 'Email', 'Via:' (preferred contact method), and 'Date:' (preferred demo date).",
      "Contact the student via phone/WhatsApp/email to confirm their session, then click 'Mark Reviewed' to mark the request handled.",
    ],
    fields: [
      {
        name: "DEMO Badge & Status",
        detail:
          "Identifies submissions made through Book a Demo forms so counselors can prioritize upcoming demo dates.",
      },
      {
        name: "Date: & Via: Fields",
        detail:
          "Shows the date the visitor requested for their demo session and whether they prefer Call, WhatsApp, or Email.",
      },
    ],
    mediaRequirements: "No uploads apply to Demo Bookings.",
    publishSteps: [
      "Click 'Mark Reviewed' once the demo slot has been confirmed with the learner.",
      "If a booking needs a follow-up call later, click 'Mark New' so it stands out again.",
    ],
    commonMistakes: [
      {
        mistake: "Missing a demo request because Enquiries and Demo bookings share one list.",
        fix: "Scan the badge at the top right of each lead card for 'DEMO' (or press Ctrl+F and type DEMO).",
      },
    ],
    safetyTips: [
      "Do not delete completed demo bookings if your team tracks monthly conversions — mark them 'Reviewed' instead.",
    ],
  },
  {
    id: "popups",
    label: "Popups & Modals",
    badge: "Admissions, Demo & Enquire",
    sectionKeys: ["popups"],
    purpose:
      "Edit every word and option inside the website's popups: the automatic 'Admissions Have Started!' popup, Book a Demo / Enquire Now modals (labels, placeholders, time slots, confirmation messages), and the Video popup.",
    steps: [
      "Select 'Popups & Modals' in the left sidebar.",
      "Use 'Show / Hide Admissions Welcome Popup' at the top to turn the automatic welcome popup on or off across the live site.",
      "Open 'Admissions Welcome Popup' to edit its badge, headline, stats (Next Batch, Format, Placement), phone placeholder, submit/dismiss buttons, and confirmation text.",
      "Open 'Book a Demo & Enquire Modals' to edit Demo vs Enquire headings, perks list, contact method chips, Preferred Time Slots (one slot per line), field labels, and thank-you screens.",
      "Open 'Video & Shared Popups' to edit video unavailable copy and shared breadcrumb labels.",
      "Click 'Save changes' after editing — use 'Undo' / 'Redo' anytime before saving.",
    ],
    fields: [
      {
        name: "Preferred Time Slots (Demo Modal)",
        detail: "Enter one time slot option per line (press Enter between slots). Visitors pick one from the dropdown.",
      },
      {
        name: "Admissions Popup Enabled / Dismiss",
        detail: "Visitors can still dismiss the popup with the close or 'Explore Website First' button; all copy is editable right here.",
      },
    ],
    mediaRequirements: "Popup logos automatically use the Footer White / Crest logo uploaded in Header, Footer & Contact → Logos.",
    publishSteps: [
      "Click 'Save changes' inside the active popup tab.",
      "Visit the live website via 'View website ↗' and open 'Book a Demo' or 'Enquire Now' to verify your changes.",
    ],
    commonMistakes: [
      {
        mistake: "Demo time slots all appeared as one single dropdown line.",
        fix: "Put each time slot on its own separate line inside 'Preferred Time Slots (one per line)'.",
      },
    ],
    safetyTips: [
      "Keep confirmation messages clear about what happens next (e.g., WhatsApp / phone callback).",
    ],
  },
  {
    id: "policies",
    label: "Policies & Extra Pages",
    badge: "Privacy, Terms, Refund & Careers",
    sectionKeys: ["policies"],
    purpose:
      "Edit Privacy Policy, Terms of Service, Refund & Cancellation Policy, Careers, Hire Our Graduates, and 404 Page text, or show/hide those pages directly from the top visibility bar.",
    steps: [
      "Open 'Policies & Extra Pages' in the left sidebar.",
      "Use the inline 'Show / Hide ...' bar inside Privacy, Terms & Refund, Careers Page, or Hire Graduates Page to turn whole pages or individual sections on or off.",
      "In 'Page Content', start each section with '## Heading' on its own line, write the paragraph below it, and leave one blank line before the next '## Heading'.",
      "Keep 'Optional Notice Banner (leave blank to hide)' empty if you do not want a highlighted notice banner at the top of the page.",
      "Use 'Careers Page', 'Hire Graduates Page', or '404 Page' tabs to edit headings, role cards, and call-to-action copy, and click 'Save changes'.",
    ],
    fields: [
      {
        name: "Optional Notice Banner (leave blank to hide)",
        detail:
          "Leave this box blank to hide the notice box completely. Any text you type here appears inside an alert banner above the policy sections.",
      },
      {
        name: "{email} and {phone} placeholders",
        detail:
          "Using {email} or {phone} inside a policy automatically fills in your Contact Email / Primary Phone from Header, Footer & Contact → Contact & WhatsApp.",
      },
    ],
    mediaRequirements: "No image uploads are required on legal, Careers, or Hire text pages.",
    publishSteps: [
      "Review each policy section heading ('## Heading') and paragraph spacing.",
      "Click 'Save changes' at the bottom of the tab to update the live website.",
    ],
    commonMistakes: [
      {
        mistake: "Missing a blank line between two policy sections so they merge into one paragraph.",
        fix: "Leave an empty line above each new '## Heading' line.",
      },
      {
        mistake: "Wanting a cleaner policy page without a yellow notice box.",
        fix: "Clear 'Optional Notice Banner (leave blank to hide)' completely and click 'Save changes'—the banner disappears automatically.",
      },
    ],
    safetyTips: [
      "Use 'Undo' and 'Redo' at any time while editing policies without deleting or unpublishing the live page.",
    ],
  },
  {
    id: "site",
    label: "Header, Footer & Contact",
    badge: "Logos, Contact & Backup",
    sectionKeys: ["site"],
    purpose:
      "Manage settings that apply across every page at once: phone numbers, email, WhatsApp, campus address, Instagram link, header/footer logos, navigation menu items, footer text, JSON backup export/import, and admin password.",
    steps: [
      "Open 'Header, Footer & Contact' in the left sidebar.",
      "Under 'Contact & WhatsApp', edit global phone numbers, WhatsApp, email, enquiry alert email, campus address, or Instagram URL once to update Header, Footer, Contact Us, and Lead forms everywhere, then click 'Save changes'.",
      "Under 'Logos', replace the Header Logo or Footer White Logo crest.",
      "Use 'Header & Navbar' to edit menu item labels and the top-right action button, and 'Footer' for all footer text, columns, software tags, and bottom links.",
      "Under 'Backup (Export / Import)', click 'Export cms-config.json' regularly to save a full offline backup.",
      "Under 'Account', update your admin login password (minimum 8 characters).",
    ],
    fields: [
      {
        name: "Header Logo vs Footer White Logo",
        detail:
          "Header Logo sits on the white top bar; Footer White Logo is light/white artwork meant for the dark purple footer background.",
      },
      {
        name: "Export cms-config.json & Import config JSON",
        detail:
          "Exports or imports a JSON bundle of your text edits, slots, and lists (and uploaded browser media in local testing mode; live backend uploads remain on the server).",
      },
    ],
    mediaRequirements:
      "Logos accept image files up to 12 MB (use crisp PNG/WebP with transparent background where possible). Keep the Footer White Logo light-colored so it remains readable on dark purple.",
    publishSteps: [
      "Click 'Save changes' inside Contact & WhatsApp, Logos, Header & Navbar, or Footer.",
      "Always export a backup (`Export cms-config.json`) before importing an older JSON config.",
    ],
    commonMistakes: [
      {
        mistake: "Uploading a dark-colored logo into Footer White Logo so it disappears against the purple footer.",
        fix: "Use a white/light version of the crest for Footer White Logo, or click 'Undo' before saving.",
      },
    ],
    safetyTips: [
      "Keep a dated copy of cms-config.json before importing a config file.",
      "Importing cms-config.json replaces current CMS text, media references, and lists — export a fresh backup right before importing.",
    ],
  },
];

/* Field-level tooltip explanations (strictly matching real RecordForm fields & constraints) */
const FIELD_HELP_BY_CONTEXT = {
  "list:courses": {
    cat: {
      title: "Short Category Tag",
      body: "Short label shown on the course card pill (for example: HR, Payroll, Accounting, Pharmacy).",
    },
    cardCategory: {
      title: "Filter Tab Category",
      body: "Tab heading used to group courses on /courses (for example: HR & Corporate).",
    },
  },
  "list:gallery": {
    cat: {
      title: "Gallery Filter Category",
      body: "Enter one of the exact gallery tabs so filters work properly: Classroom, Campus, Training, Workshops, or Events.",
    },
  },
  "list:blogs": {
    cat: {
      title: "Blog Category",
      body: "Topic label shown on the article card (for example: HR Management, Payroll Management, Career Guidance).",
    },
  },
};

const FIELD_HELP_COMMON = {
  slug: {
    title: "URL Slug Format",
    body: "Use lowercase letters, numbers, and hyphens only — no spaces or symbols (example: hr-management). This creates the web link for this item.",
  },
  tags: {
    title: "Comma-Separated Tags",
    body: "Type each tag separated by a comma (example: SHRM Aligned, HRMS Tools). Each comma creates a separate badge.",
  },
  syllabus: {
    title: "Curriculum Modules Format",
    body: "Put one module on each line using a vertical bar '|' between the module name and topics. Example: HR Fundamentals | Role of HR, policies, structure",
  },
  faqs: {
    title: "FAQs Format (Question | Answer)",
    body: "Put one FAQ per line with a vertical bar '|' separating Question and Answer. Example: Is an internship included? | Planned after training, subject to confirmation.",
  },
  objectives: {
    title: "One Item Per Line",
    body: "Press Enter after each objective so every line becomes a clean bullet point on the course page.",
  },
  benefits: {
    title: "One Benefit Per Line",
    body: "Press Enter after each course benefit (e.g. internship, placement assistance, certification) to display each one as its own bullet in the 'Course Benefits' card on the course page.",
  },
  outcomes: {
    title: "One Outcome Per Line",
    body: "Press Enter after each career outcome to display each one as its own bullet.",
  },
  features: {
    title: "Bullet Features (One Per Line)",
    body: "Enter each feature on a separate line (press Enter between items).",
  },
  body: {
    title: "Article Paragraphs",
    body: "Press Enter twice (leave one empty line) between paragraphs. Single line breaks within the same block stay in one paragraph.",
  },
  date: {
    title: "Publish Date Format",
    body: "Always use YYYY-MM-DD (year-month-day), for example 2026-12-03, so dates sort and display cleanly.",
  },
  wide: {
    title: "Wide Featured Card",
    body: "When checked, this video card spans across the bottom row of the Campus Life video grid.",
  },
  color: {
    title: "Text Hex Color / Style",
    body: "For hex inputs, start with '#' followed by 6 characters (example: #222222). For dropdowns, select the website color theme.",
  },
  link: {
    title: "Full URL Required",
    body: "Enter the complete web address starting with https:// (for example: https://wa.me/918129108777).",
  },
  order: {
    title: "Display Order",
    body: "Controls list order on the website. Smaller numbers (0, 1, 2) appear first.",
  },
  is_published: {
    title: "Published Visibility",
    body: "Checked = visible to website visitors after saving. Unchecked = saved as hidden draft.",
  },
  img: {
    title: "Image Upload & URL",
    body: "Required where marked with *. Accepts image files up to 12 MB, or an existing /images/... path. No fixed pixel dimensions are enforced, but match the card's shape.",
  },
  poster: {
    title: "Video Poster Thumbnail",
    body: "Preview image shown before visitors press play. Accepts image files up to 12 MB (required *).",
  },
  image: {
    title: "Photo Upload",
    body: "Accepts image files up to 12 MB, or an existing /images/... path.",
  },
  media: {
    title: "Slot Photo Upload",
    body: "Accepts image files up to 12 MB. Click 'Remove photo' (or 'Undo') if you want to remove a custom upload or step back before saving.",
  },
  src: {
    title: "Video Upload",
    body: "Required (*). Accepts MP4, WebM, or QuickTime videos up to 80 MB, or paste a /videos/... path.",
  },
};

export function getFieldHelp(field, editorId = "") {
  if (!field || !field.name) return null;

  // Match context prefix like "list:courses" or "list:gallery"
  const parts = String(editorId).split(":");
  const contextKey = parts.length >= 2 ? `${parts[0]}:${parts[1]}` : "";
  if (contextKey && FIELD_HELP_BY_CONTEXT[contextKey]?.[field.name]) {
    return FIELD_HELP_BY_CONTEXT[contextKey][field.name];
  }

  // Only show field-level tooltips on fields with special formats, uploads, or constraints
  if (FIELD_HELP_COMMON[field.name]) {
    if (field.name === "color" && field.type === "select") {
      return null;
    }
    return FIELD_HELP_COMMON[field.name];
  }

  return null;
}

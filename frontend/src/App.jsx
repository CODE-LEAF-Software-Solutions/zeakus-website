import { lazy, Suspense, useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import ScrollToTop from "./components/ScrollToTop";
import WhatsAppIcon from "./components/WhatsAppIcon";
import { ScrollProgress, PageTransition } from "./components/shared";
import { LeadModalProvider } from "./components/LeadModal";
import AdmissionsPopup from "./components/AdmissionsPopup";
import { CmsProvider, useCms } from "./lib/cms";
import { getRouteMeta } from "./data/seo";
import { usePageMeta } from "./lib/usePageMeta";
import { initAnalytics, trackPageView } from "./lib/analytics";

import Header from "./components/Header";
import LogoLoader from "./components/LogoLoader";
import Hero from "./components/Hero";
import Features from "./components/Features";
import CareerJourney from "./components/CareerJourney";
import FeaturedCourses from "./components/FeaturedCourses";
import Testimonials from "./components/Testimonials";
import Mentors from "./components/Mentors";
import VideoGallery from "./components/VideoGallery";
import Knowledge from "./components/Knowledge";
import AdmissionCTA from "./components/AdmissionCTA";
import Footer from "./components/Footer";
import Vis from "./components/Vis";

import About from "./pages/About";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import Placements from "./pages/Placements";
import Gallery from "./pages/Gallery";
import Blogs from "./pages/Blogs";
import BlogDetail from "./pages/BlogDetail";
import Hire from "./pages/Hire";
import Careers from "./pages/Careers";
import Policy from "./pages/Policy";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

const AdminPage = lazy(() => import("./pages/AdminPage"));

function Home() {
  usePageMeta(getRouteMeta("/"));
  return (
    <>
      <Vis page="home" id="hero"><Hero /></Vis>
      <Vis page="home" id="features"><Features /></Vis>
      <Vis page="home" id="journey"><CareerJourney /></Vis>
      <Vis page="home" id="courses"><FeaturedCourses /></Vis>
      <Vis page="home" id="testimonials"><Testimonials /></Vis>
      <Vis page="home" id="mentors"><Mentors /></Vis>
      <Vis page="home" id="videos"><VideoGallery /></Vis>
      <Vis page="home" id="insights"><Knowledge /></Vis>
      <Vis page="home" id="admission"><AdmissionCTA /></Vis>
    </>
  );
}

/* Shows the 404 page instead of a page the admin has hidden. */
function Gate({ id, children }) {
  const { isPageHidden } = useCms();
  return isPageHidden(id) ? <NotFound /> : children;
}

function SiteLayout() {
  const { siteInfo } = useCms();
  const location = useLocation();

  useEffect(() => {
    return initAnalytics();
  }, []);

  useEffect(() => {
    trackPageView(`${location.pathname}${location.search}`);
  }, [location.pathname, location.search]);

  return (
    <LeadModalProvider>
      <LogoLoader enabled={location.pathname === "/"} />
      <ScrollProgress />
      <AdmissionsPopup />
      <Header />

      <main>
        <PageTransition key={location.pathname}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<Gate id="about"><About /></Gate>} />
            <Route path="/courses" element={<Gate id="courses"><Courses /></Gate>} />
            <Route path="/courses/:slug" element={<Gate id="courses"><CourseDetail /></Gate>} />
            <Route path="/placements" element={<Gate id="placements"><Placements /></Gate>} />
            <Route path="/gallery" element={<Gate id="gallery"><Gallery /></Gate>} />
            <Route path="/blogs" element={<Gate id="blogs"><Blogs /></Gate>} />
            <Route path="/blogs/:slug" element={<Gate id="blogs"><BlogDetail /></Gate>} />
            <Route path="/hire" element={<Gate id="hire"><Hire /></Gate>} />
            <Route path="/careers" element={<Gate id="careers"><Careers /></Gate>} />
            <Route path="/privacy" element={<Gate id="privacy"><Policy kind="privacy" /></Gate>} />
            <Route path="/terms" element={<Gate id="terms"><Policy kind="terms" /></Gate>} />
            <Route path="/refund-policy" element={<Gate id="refund-policy"><Policy kind="refund-policy" /></Gate>} />
            <Route path="/contact" element={<Gate id="contact"><Contact /></Gate>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </PageTransition>
      </main>

      <Vis page="site" id="footer">
        <Footer />
      </Vis>

      <Vis page="site" id="whatsapp_float">
        <a
          className="wa-float"
          href={`https://wa.me/${siteInfo.whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
        >
          <WhatsAppIcon size={54} />
        </a>
      </Vis>
    </LeadModalProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <MotionConfig reducedMotion="user">
        <CmsProvider>
          <Routes>
            <Route
              path="/admin/*"
              element={
                <Suspense fallback={null}>
                  <AdminPage />
                </Suspense>
              }
            />
            <Route path="*" element={<SiteLayout />} />
          </Routes>
        </CmsProvider>
      </MotionConfig>
    </BrowserRouter>
  );
}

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
      <Hero />
      <Features />
      <CareerJourney />
      <FeaturedCourses />
      <Testimonials />
      <Mentors />
      <VideoGallery />
      <Knowledge />
      <AdmissionCTA />
    </>
  );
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
            <Route path="/about" element={<About />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:slug" element={<CourseDetail />} />
            <Route path="/placements" element={<Placements />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/blogs/:slug" element={<BlogDetail />} />
            <Route path="/hire" element={<Hire />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/privacy" element={<Policy kind="privacy" />} />
            <Route path="/terms" element={<Policy kind="terms" />} />
            <Route path="/refund-policy" element={<Policy kind="refund-policy" />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </PageTransition>
      </main>

      <Footer />

      <a
        className="wa-float"
        href={`https://wa.me/${siteInfo.whatsapp}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
      >
        <WhatsAppIcon size={54} />
      </a>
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

import { MotionConfig } from "framer-motion";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import ScrollToTop from "./components/ScrollToTop";
import { ScrollProgress, PageTransition } from "./components/shared";

import Header from "./components/Header";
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
import Placements from "./pages/Placements";
import Contact from "./pages/Contact";

function Home() {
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

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <PageTransition key={location.pathname}>
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/placements" element={<Placements />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </PageTransition>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <MotionConfig reducedMotion="user">
        <ScrollProgress />
        <Header />

        <main>
          <AnimatedRoutes />
        </main>

        <Footer />
      </MotionConfig>
    </BrowserRouter>
  );
}

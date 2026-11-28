import { useState, useEffect, useRef } from "react";
import { Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import "../styles/Header.css";

const links = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
  { label: "Courses", path: "/courses" },
  { label: "Placements", path: "/placements" },
  { label: "Contact Us", path: "/contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const location = useLocation();
  const headerRef = useRef(null);

  // Close menu after page navigation
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Header shadow on scroll
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close menu on outside touch or click
  useEffect(() => {
    const handleOutside = (event) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const isActive = (path) => {
    if (path === "/") {
      return location.pathname === "/";
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(path + "/")
    );
  };

  const handleNavigation = (path) => {
    setOpen(false);

    if (path === "/" && location.pathname === "/") {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "smooth",
      });
    }
  };

  return (
    <header
      ref={headerRef}
      className={`header ${scrolled ? "scrolled" : ""}`}
    >
      <div className="container header-in">

        {/* LOGO */}
        <Link
          to="/"
          className="logo"
          onClick={() => handleNavigation("/")}
          aria-label="Z Institution Home"
        >
          <img src="/images/logo.png" alt="Z Institution" />
        </Link>

        {/* NAVIGATION */}
        <nav
          id="main-navigation"
          className={`nav ${open ? "open" : ""}`}
        >
          {links.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={isActive(item.path) ? "active" : ""}
              aria-current={isActive(item.path) ? "page" : undefined}
              onClick={() => handleNavigation(item.path)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          className={`burger ${open ? "active" : ""}`}
          onClick={() => setOpen((previous) => !previous)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="main-navigation"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>

      </div>
    </header>
  );
}

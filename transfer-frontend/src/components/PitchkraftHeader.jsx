import { useEffect, useRef, useState } from "react";
import "./PitchkraftHeader.css";

const NAV_LINKS = [
  {
    href: "https://www.pitchkraft.ai/email-personalization-why-it-matters/",
    label: "Why Personalize",
  },
  {
    href: "https://www.pitchkraft.ai/how-pitchkraft-works/",
    label: "How It Works",
  },
  {
    href: "https://www.pitchkraft.ai/support/",
    label: "Support",
  },
  {
    href: "https://www.pitchkraft.ai/roadmap/",
    label: "Roadmap",
  },
  {
    href: "https://www.pitchkraft.ai/contact-us/",
    label: "Contact Us",
  },
];

function UserIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

export default function PitchkraftHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!headerRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="pitchkraft-header" ref={headerRef}>
      <div className="pitchkraft-header__bar">
        <a
          className="pitchkraft-header__logo"
          href="https://www.pitchkraft.ai/"
          aria-label="PitchKraft Home"
          onClick={closeMenu}
        >
          <img
            src="https://www.pitchkraft.ai/wp-content/uploads/2025/08/Pitchkraft_logo.png"
            alt="PitchKraft"
          />
        </a>

        <nav className="pitchkraft-header__nav" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <a
          className="pitchkraft-header__cta pitchkraft-header__cta--desktop"
          href="https://app.pitchkraft.ai/"
        >
          <UserIcon />
          <span>Login/Register</span>
        </a>

        <button
          type="button"
          className={[
            "pitchkraft-header__toggle",
            menuOpen ? "is-open" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          aria-controls="pitchkraft-mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="pitchkraft-header__hamburger" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>

          <span className="pitchkraft-header__close" aria-hidden="true" />
        </button>
      </div>

      <div
        id="pitchkraft-mobile-menu"
        className={[
          "pitchkraft-header__mobile",
          menuOpen ? "is-open" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {NAV_LINKS.map((link) => (
          <a key={link.href} href={link.href} onClick={closeMenu}>
            {link.label}
          </a>
        ))}

        <a
          className="pitchkraft-header__cta"
          href="https://app.pitchkraft.ai/"
          onClick={closeMenu}
        >
          <UserIcon />
          <span>Login/Register</span>
        </a>
      </div>
    </header>
  );
}

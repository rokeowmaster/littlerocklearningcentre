import Image from "next/image";
import Link from "next/link";

const links = [
  { href: "/about", label: "Our story" },
  { href: "/learning", label: "Learning" },
  { href: "/admissions", label: "Admissions" },
  { href: "/fees", label: "Fees" },
  { href: "/school-life", label: "School life" },
];

export default function SiteHeader() {
  return (
    <>
      <div className="topbar">
        <div className="topbar-inner">
          <a className="topbar-location" href="/contact">
            <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16">
              <path
                d="M13 6.67c0 3.33-5 7.33-5 7.33S3 10 3 6.67a5 5 0 1 1 10 0Z"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
              />
              <circle cx="8" cy="6.5" r="1.6" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <span>Kisumu, Kenya</span>
          </a>
          <div className="topbar-phones">
            <span>Let&apos;s talk about your little learner</span>
            <a href="tel:+254723825886">0723 825 886</a>
            <span className="topbar-divider" aria-hidden="true">
              /
            </span>
            <a href="tel:+254794704066">0794 704 066</a>
          </div>
        </div>
      </div>
      <header className="site-header" id="top">
        <div className="header-inner">
          <Link
            aria-label="Little Rock Learning Centre home"
            className="brand"
            href="/"
          >
            <Image
              alt=""
              className="brand-crest"
              height={68}
              priority
              src="/school-crest.png"
              width={68}
            />
            <span className="brand-copy">
              <span className="brand-name">Little Rock</span>
              <span className="brand-subtitle">Learning Centre · Kisumu</span>
            </span>
          </Link>
          <nav aria-label="Main navigation" className="desktop-nav">
            {links.map((link) => (
              <a href={link.href} key={link.href}>
                {link.label}
              </a>
            ))}
            <a className="portal-link" href="/portal">
              Student portal
            </a>
            <a className="nav-cta" href="/admissions">
              Enrol today <span aria-hidden="true">↗</span>
            </a>
          </nav>
          <details className="mobile-menu">
            <summary aria-label="Open navigation menu">
              <span />
              <span />
            </summary>
            <nav aria-label="Mobile navigation">
              {links.map((link) => (
                <a href={link.href} key={link.href}>
                  {link.label}
                </a>
              ))}
              <a href="/portal">Student portal</a>
              <a href="/contact">Contact us</a>
            </nav>
          </details>
        </div>
      </header>
    </>
  );
}

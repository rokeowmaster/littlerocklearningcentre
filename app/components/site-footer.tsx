import Image from "next/image";
import Link from "next/link";

const links = [
  { href: "/about", label: "Our story" },
  { href: "/learning", label: "Learning" },
  { href: "/admissions", label: "Admissions" },
  { href: "/fees", label: "Fees" },
  { href: "/school-life", label: "School life" },
  { href: "/contact", label: "Contact" },
];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <Link aria-label="Little Rock Learning Centre home" className="footer-brand" href="/">
          <Image
            alt=""
            height={49}
            src="/school-crest.png"
            width={49}
          />
          <span>
            <strong>Little Rock</strong>
            <small>Learning Centre · Kisumu</small>
          </span>
        </Link>
        <p className="footer-motto">Play. Learn. Discover.</p>
        <nav aria-label="Footer navigation" className="footer-links">
          {links.map((link) => (
            <a href={link.href} key={link.href}>
              {link.label}
            </a>
          ))}
          <a href="/portal">Student portal</a>
        </nav>
        <div className="footer-contact">
          <span>Kisumu, Kenya</span>
          <a href="tel:+254723825886">0723 825 886</a>
          <a href="tel:+254794704066">0794 704 066</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>Little Rock Learning Centre</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}

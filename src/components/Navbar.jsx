"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AnimatedLogo from "@/components/AnimatedLogo";

const links = [
  { href: "/leistungen", label: "Leistungen" },
  { href: "/projekte", label: "Projekte" },
  { href: "/ueber-uns", label: "Über DS" },
  { href: "/ratgeber", label: "Wissen" },
  { href: "/region", label: "Region" },
];

export default function Navbar() {
  const pathname = usePathname();
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        document.documentElement.style.setProperty("--saw-angle", reducedMotion.matches ? "0deg" : `${window.scrollY * 0.12}deg`);
        frame = 0;
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    reducedMotion.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", update);
      reducedMotion.removeEventListener("change", update);
      window.cancelAnimationFrame(frame);
      document.documentElement.style.removeProperty("--saw-angle");
    };
  }, []);
  return <header className="site-header">
    <div className="site-topline"><span>Zimmerermeister Dennis Steckel · Grebin / Schleswig-Holstein</span><a href="tel:+491729759134">Anrufen: 0172 9759134</a></div>
    <div className="page-wrap site-header-inner">
      <Link href="/" className="brand-mark" aria-label="DS Zimmerei & Holzbau – Startseite"><AnimatedLogo sizes="60px" preload /><span className="brand-text"><strong>DS ZIMMEREI &amp; HOLZBAU</strong><small>DENNIS STECKEL · MEISTERBETRIEB</small></span><span className="brand-mobile">DS ZIMMEREI</span></Link>
      <nav className="desktop-nav" aria-label="Hauptnavigation">{links.map(({ href, label }) => <Link key={href} href={href} aria-current={pathname === href || (href !== "/kontakt" && pathname.startsWith(`${href}/`)) ? "page" : undefined}>{label}</Link>)}</nav>
      <Link href="/kontakt" className="header-cta">Projekt besprechen</Link>
      <details className="mobile-menu">
        <summary className="menu-toggle">
          <span className="menu-toggle-label menu-label-closed">Menü</span>
          <span className="menu-toggle-label menu-label-open">Schließen</span>
          <span className="menu-toggle-lines" aria-hidden="true"><i /><i /></span>
        </summary>
        <nav id="mobile-menu" aria-label="Mobile Navigation" className="mobile-nav">
          <p className="mobile-nav-eyebrow">Navigation / DS Holzbau</p>
          {links.map(({ href, label }) => <a key={href} href={href} aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}><span>{label}</span></a>)}
          <a href="/kontakt" className="mobile-nav-cta"><span>Projekt besprechen</span></a>
          <div><a href="tel:+491729759134">0172 9759134</a><a href="mailto:kontakt@ds-zimmerei-holzbau.de">kontakt@ds-zimmerei-holzbau.de</a></div>
        </nav>
      </details>
    </div>
  </header>;
}

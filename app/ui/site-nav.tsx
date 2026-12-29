"use client";
import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BlockText } from "./block-title";
import { RAINBOW_COLORS } from "./colors";
import { pixelFont } from "./pixel-font";
import styles from "./dig.module.css";

// The same colors as the homepage's link blocks.
const LINKS = [
  { href: "/projects", title: "Projects", color: 72 },
  { href: "/trivia", title: "Trivia", color: 82 },
  { href: "https://linkedin.com/in/joseph-crone", title: "LinkedIn", color: 18 },
];

/**
 * The bar at the top of every page except the homepage, whose link blocks do
 * the same job. It is fixed, so pages leave room for it in their top padding.
 */
export default function SiteNav() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <nav aria-label="Main" className={clsx(styles.nav, "fixed inset-x-0 top-0 z-50")}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="block w-20 shrink py-3 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-36"
        >
          <span className="sr-only">DigDays home</span>
          <BlockText text="DigDays" />
        </Link>
        <ul className="flex gap-1.5 sm:gap-3">
          {LINKS.map(({ href, title, color }) => {
            const external = href.startsWith("https");
            const current =
              pathname === href
                ? "page"
                : pathname.startsWith(`${href}/`)
                  ? "true"
                  : undefined;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={current}
                  className={clsx(
                    styles.block,
                    styles.loose,
                    styles.navLink,
                    pixelFont.className,
                    "block px-2.5 py-2.5 text-xl leading-none sm:px-4 sm:text-2xl"
                  )}
                  style={{ "--on": RAINBOW_COLORS[color] } as React.CSSProperties}
                  {...(external && {
                    target: "_blank",
                    rel: "noopener noreferrer",
                  })}
                >
                  {title}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

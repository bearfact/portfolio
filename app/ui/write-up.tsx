import clsx from "clsx";
import { ReactNode } from "react";
import Link from "next/link";
import { RAINBOW_COLORS } from "./colors";
import IdleWorker from "./idle-worker";
import { pixelFont } from "./pixel-font";
import { WRITE_UPS } from "./write-ups";
import styles from "./dig.module.css";

type WriteUpProps = {
  /** Its route under /projects, listed in write-ups.ts. */
  slug: string;
  date: string;
  /** The live site, if there is one. */
  site?: { href: string; label: string };
  children: ReactNode;
};

/**
 * A project write-up. The project's block from the list page sits at ground
 * level, and the article is in the hole below it. Plain h2, ul, a and
 * figcaption elements are styled by .prose in dig.module.css.
 */
export default function WriteUp({
  slug,
  date,
  site,
  children,
}: WriteUpProps) {
  const position = WRITE_UPS.findIndex((w) => w.slug === slug);
  const { title, color } = WRITE_UPS[position];
  const next = WRITE_UPS[(position + 1) % WRITE_UPS.length];
  return (
    <div
      className={clsx(
        pixelFont.variable,
        "flex min-h-screen flex-col overflow-x-clip"
      )}
      style={{ "--block": RAINBOW_COLORS[color] } as React.CSSProperties}
    >
      <main className="flex grow flex-col">
        <article className="flex grow flex-col">
          <header className="relative z-10 mx-auto w-full max-w-4xl px-4 pt-48 sm:px-6 sm:pt-62">
            <div className="relative">
              <IdleWorker className="top-0 right-16 sm:right-28" />
              <div className={clsx(styles.block, "p-6 sm:p-9")}>
                <p className="font-medium tabular-nums">{date}</p>
                <h1
                  className={clsx(
                    pixelFont.className,
                    "mt-1 text-6xl leading-[0.85] text-balance sm:text-8xl"
                  )}
                >
                  {title}
                </h1>
                {site && (
                  <a
                    href={site.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block font-bold underline decoration-2 underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#1a0d12]"
                  >
                    {site.label}
                  </a>
                )}
              </div>
            </div>
          </header>
          <div className={clsx(styles.layer, styles.layer2, "-mt-14 grow pb-24")}>
            <div className="mx-auto max-w-4xl px-4 sm:px-12">
              <div className={clsx(styles.hole, "px-4 pt-28 pb-20 sm:px-12")}>
                <div
                  className={clsx(
                    styles.prose,
                    "mx-auto max-w-2xl text-lg leading-relaxed text-gray-200"
                  )}
                >
                  {children}
                </div>
              </div>
            </div>
          </div>
        </article>
        <nav
          aria-label="More projects"
          className={clsx(styles.layer, styles.layer3)}
        >
          <div className="mx-auto max-w-4xl px-4 pt-16 pb-20 sm:px-6">
            <div className={styles.socket}>
              <Link
                href={`/projects/${next.slug}`}
                className={clsx(
                  styles.block,
                  "group flex flex-wrap items-end justify-between gap-x-8 gap-y-4 p-6 sm:p-9"
                )}
                style={
                  { "--block": RAINBOW_COLORS[next.color] } as React.CSSProperties
                }
              >
                <span>
                  <span className="block font-medium">Next project</span>
                  <span
                    className={clsx(
                      pixelFont.className,
                      "mt-1 block text-5xl leading-[0.85] text-balance sm:text-6xl"
                    )}
                  >
                    {next.title}
                  </span>
                </span>
                <span className="font-bold">
                  Read the write-up{" "}
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
                  >
                    -&gt;
                  </span>
                </span>
              </Link>
            </div>
          </div>
        </nav>
      </main>
    </div>
  );
}

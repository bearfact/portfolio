"use client";
import clsx from "clsx";
import Link from "next/link";
import Blocks from "./ui/blocks";
import { RAINBOW_COLORS } from "./ui/colors";
import Hero from "./ui/hero";
import IdleWorker from "./ui/idle-worker";
import Intro from "./ui/intro";
import { pixelFont } from "./ui/pixel-font";
import useIsTouchDevice from "./ui/use-is-touch-device";
import styles from "./ui/dig.module.css";

const LINKS = [
  {
    href: "https://linkedin.com/in/joseph-crone",
    title: "LinkedIn",
    desc: "Find out more about my professional background.",
    color: 18,
  },
  {
    href: "https://github.com/bearfact",
    title: "GitHub",
    desc: "View some code and things I've been working on.",
    color: 46,
  },
  {
    href: "/projects",
    title: "Projects",
    desc: "Explore some past projects.",
    color: 72,
  },
  {
    href: "/trivia",
    title: "Trivia",
    desc: "Test your knowledge with a quick trivia game.",
    color: 82,
  },
];

export default function Home() {
  const isTouch = useIsTouchDevice();
  return (
    <main className="relative isolate flex min-h-screen flex-col overflow-x-clip">
      {!isTouch && <Blocks />}
      <div className="flex grow flex-col items-center justify-center px-4 py-16 sm:px-6">
        <div className="relative w-full max-w-2xl text-center">
          <Hero />
          <div className="mt-8 text-lg text-gray-300">
            Mentor | Architect | Engineer | Leader | AI Enthusiast
          </div>
          <Intro />
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-4xl px-4 sm:px-6 xl:px-0">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {LINKS.map(({ href, title, desc, color }) => (
            // The intro measures this wrapper, which stays put on hover.
            <div key={href} data-intro-link data-intro-color={color}>
              <Link
                href={href}
                className={clsx(
                  styles.block,
                  styles.loose,
                  "group flex flex-col p-4 sm:p-5",
                )}
                style={
                  { "--block": RAINBOW_COLORS[color] } as React.CSSProperties
                }
                {...(href.startsWith("https") && {
                  target: "_blank",
                  rel: "noopener noreferrer",
                })}
              >
                <h2
                  className={clsx(
                    pixelFont.className,
                    "text-3xl leading-none whitespace-nowrap sm:text-4xl md:text-3xl lg:text-4xl",
                  )}
                >
                  {title}{" "}
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
                  >
                    -&gt;
                  </span>
                </h2>
                <p className="mt-2 text-sm">{desc}</p>
              </Link>
            </div>
          ))}
        </div>
        {/* Where the worker ends up after the intro. */}
        <IdleWorker
          data-intro-rest
          className="bottom-0 left-[calc(100%+5rem)] hidden xl:block"
        />
      </div>

      {/* Behind the cursor squares, so they light up the soil as well. */}
      <div data-ground aria-hidden="true" className="relative -z-10">
        <div className={clsx(styles.layer, styles.layer1, "h-28")} />
        <div className={clsx(styles.layer, styles.layer2, "h-24")} />
      </div>
    </main>
  );
}

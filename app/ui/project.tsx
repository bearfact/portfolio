import clsx from "clsx";
import { ReactNode } from "react";
import Link from "next/link";
import { RAINBOW_COLORS } from "./colors";
import { pixelFont } from "./pixel-font";
import styles from "./dig.module.css";

type ProjectProps = {
  date: string;
  href: string;
  title: string;
  desc: string;
  action: string;
  /** Index into RAINBOW_COLORS; see project-colors.ts. */
  color: number;
  images?: ReactNode;
  /** Puts the images beside the text on large screens instead of below it. */
  imagesBeside?: boolean;
  className?: string;
};

/** One project, as a colored block that lifts out of the dirt on hover. */
export default function Project({
  date,
  href,
  title,
  desc,
  action,
  color,
  images,
  imagesBeside,
  className,
}: ProjectProps) {
  return (
    <article className={clsx(styles.socket, className)}>
      <div
        className={clsx(
          styles.block,
          "group flex flex-col gap-8 p-6 sm:p-9",
          imagesBeside && "xl:flex-row xl:items-center xl:gap-10"
        )}
        style={{ "--block": RAINBOW_COLORS[color] } as React.CSSProperties}
      >
        <div
          className={clsx(
            "flex flex-col items-start",
            imagesBeside && "xl:w-80 xl:shrink-0",
            !images && "grow"
          )}
        >
          <p className="font-medium tabular-nums">{date}</p>
          <h3
            className={clsx(
              pixelFont.className,
              "mt-1 text-5xl leading-[0.85] text-balance sm:text-6xl"
            )}
          >
            <Link href={href}>
              <span className="absolute inset-0 z-10" />
              {title}
            </Link>
          </h3>
          <p className="mt-4 max-w-[62ch] leading-relaxed">{desc}</p>
          <p className={clsx("pt-5 font-bold", !images && "mt-auto")}>
            {action}{" "}
            <span
              aria-hidden="true"
              className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
            >
              -&gt;
            </span>
          </p>
        </div>
        {images && <div className="min-w-0 grow">{images}</div>}
      </div>
    </article>
  );
}

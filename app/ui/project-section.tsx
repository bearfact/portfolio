import clsx from "clsx";
import { ReactNode } from "react";
import { pixelFont } from "./pixel-font";
import styles from "./dig.module.css";

type ProjectSectionProps = {
  id: string;
  title: string;
  /** Soil layer, 1 at the surface to 3 at the bottom. */
  layer: 1 | 2 | 3;
  children: ReactNode;
};

/** Leaves room on large screens for the shaft drawn by dig-shaft.tsx. */
export const digColumn =
  "relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:pr-8 lg:pl-60";

/** A group of projects buried in one layer of soil. */
export default function ProjectSection({
  id,
  title,
  layer,
  children,
}: ProjectSectionProps) {
  return (
    <section
      aria-labelledby={id}
      className={clsx(styles.layer, styles[`layer${layer}`])}
    >
      <div className={clsx(digColumn, "pt-20 pb-24 sm:pt-24 sm:pb-32")}>
        <h2
          id={id}
          className={clsx(
            pixelFont.className,
            "mb-8 text-6xl leading-[0.85] text-balance text-white sm:text-8xl"
          )}
        >
          {title}
        </h2>
        <div className="grid gap-6 md:grid-cols-12">{children}</div>
      </div>
    </section>
  );
}

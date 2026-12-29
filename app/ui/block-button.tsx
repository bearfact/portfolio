import clsx from "clsx";
import { pixelFont } from "./pixel-font";
import styles from "./dig.module.css";

export const SOIL_COLOR = "#c9b8ae"; // for blocks that should stay quiet

/** Class names and style for a button or link that looks like a block. */
export const blockButton = (color: string, className?: string) => ({
  className: clsx(
    styles.block,
    styles.loose,
    pixelFont.className,
    "cursor-pointer px-6 py-3 text-center text-3xl leading-none disabled:cursor-default",
    className
  ),
  // .block fills its container, which a button in a column must not do.
  style: { "--block": color, height: "auto" } as React.CSSProperties,
});

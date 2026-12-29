import clsx from "clsx";
import styles from "./dig.module.css";

/**
 * The worker standing still, drawn with CSS. This is a zero-size box at the
 * worker's feet, so position it on whatever the worker stands on.
 */
export default function IdleWorker({
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={clsx(styles.worker, className)}
      {...rest}
    />
  );
}

import { useState, useRef, useEffect } from "react";
import BlockTitle from "./block-title";
import { RAINBOW_COLORS } from "./colors";
import useIsTouchDevice from "./use-is-touch-device";

export default function Hero() {
  const [tint, setTint] = useState<string | null>(null);
  const [shift, setShift] = useState(0);
  const clearTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isTouch = useIsTouchDevice();

  // Takes on the last color of the cursor squares for a moment.
  const handleEnter = () => {
    setTint(window.localStorage.getItem("color"));
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    clearTimerRef.current = setTimeout(() => setTint(null), 3000);
  };

  useEffect(
    () => () => {
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    },
    []
  );

  // There is no cursor on touch devices, so the rainbow moves by itself.
  useEffect(() => {
    if (!isTouch) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const interval = setInterval(
      () => setShift((s) => (s + 4) % RAINBOW_COLORS.length),
      500
    );
    return () => clearInterval(interval);
  }, [isTouch]);

  return (
    <div className="w-full" onMouseEnter={isTouch ? undefined : handleEnter}>
      <BlockTitle text="DigDays" tint={tint} shift={shift} />
    </div>
  );
}

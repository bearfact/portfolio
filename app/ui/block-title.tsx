import { RAINBOW_COLORS } from "./colors";

// 5x7 letters; each # is one block.
const LETTERS: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  G: [".####", "#....", "#....", "#..##", "#...#", "#...#", ".####"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
};
const ROWS = 7;

type BlockTitleProps = {
  /** Only letters drawn in LETTERS above. */
  text: string;
  /** One color for every block, instead of the rainbow. */
  tint?: string | null;
  /** Moves the rainbow along by this many colors. */
  shift?: number;
};

/** A word stacked from blocks in the cursor animation's colors. Decorative. */
export function BlockText({ text, tint, shift = 0 }: BlockTitleProps) {
  const letters = Array.from(text.toUpperCase());
  const columns = letters.length * 6 - 1;
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${columns} ${ROWS}`}
      className="block h-auto w-full"
    >
      {letters.flatMap((letter, n) =>
        LETTERS[letter].flatMap((row, y) =>
          Array.from(row).map((cell, i) => {
            if (cell === ".") return null;
            const x = n * 6 + i;
            const color = 12 + Math.round((x / columns) * 70) + shift;
            return (
              <g key={`${x}-${y}`}>
                <rect
                  x={x}
                  y={y}
                  width={0.94}
                  height={0.94}
                  className="transition-colors duration-500 ease-in-out"
                  style={{
                    fill: tint ?? RAINBOW_COLORS[color % RAINBOW_COLORS.length],
                  }}
                />
                <rect x={x} y={y} width={0.94} height={0.16} fill="#fff" opacity={0.38} />
                <rect x={x} y={y + 0.78} width={0.94} height={0.16} opacity={0.3} />
              </g>
            );
          })
        )
      )}
    </svg>
  );
}

/** A page heading in block letters. */
export default function BlockTitle(props: BlockTitleProps) {
  return (
    <h1 data-block-title>
      <span className="sr-only">{props.text}</span>
      <BlockText {...props} />
    </h1>
  );
}

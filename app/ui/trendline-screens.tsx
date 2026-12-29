import Image from "next/image";

const screens = [
  {
    src: "/trendline-hole-entry.png",
    alt: "Trendline + hole entry screen with fairway, green location, up and down, blunder and decision questions",
  },
  {
    src: "/trendline-round-summary.png",
    alt: "Trendline + round summary showing points, fairways and greens hit against targets",
  },
  {
    src: "/trendline-trends.png",
    alt: "Trendline + trends screen charting points and fairways hit over the last 10 rounds",
  },
  {
    src: "/trendline-rounds.png",
    alt: "Trendline + list of rounds with fairways, greens and points for each",
  },
];

/** Four Trendline + phone screenshots: two per row on phones, one row above. */
export default function TrendlineScreens() {
  return (
    <div className="grid w-full max-w-[1070px] grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4">
      {screens.map(({ src, alt }) => (
        <Image
          key={src}
          width={1080}
          height={2400}
          src={src}
          alt={alt}
          sizes="(min-width: 1140px) 256px, (min-width: 640px) 25vw, 50vw"
          className="h-auto w-full rounded-lg border border-gray-700"
        />
      ))}
    </div>
  );
}

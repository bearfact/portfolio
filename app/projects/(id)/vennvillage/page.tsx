import type { Metadata } from "next";
import Image from "next/image";
import WriteUp from "@/app/ui/write-up";

export const metadata: Metadata = {
  title: "Venn Village",
  description:
    "How I built Venn Village, a map that finds the parts of the United States within reach of all your favorite hobbies.",
};

const imageClass = "mb-4 h-auto w-full rounded-lg border border-gray-700";

export default function Page() {
  return (
    <WriteUp
      slug="vennvillage"
      date="Jan 2027"
      site={{ href: "https://vennvillage.com", label: "vennvillage.com" }}
    >
      <figure className="mb-10">
        <Image
          width={1920}
          height={1200}
          src="/vennvillage-colorado.png"
          alt="Venn Village map of Colorado with gold areas where skiing, golf and mountain biking are all in range"
          sizes="(min-width: 768px) 672px, 100vw"
          loading="eager"
          className={imageClass}
        />
        <figcaption>
          Gold marks everywhere in range of two sizable ski areas, a public
          or resort golf course, and a mountain bike trail system
        </figcaption>
      </figure>

      <h2>Overview</h2>
      <p className="mb-6">
        Venn Village is a side project I built to answer a simple question:
        where in the United States could I live and be close to everything I
        like to do? You pick your hobbies, set how far you would go for each
        one, and the map shows where they all overlap.
      </p>
      <p className="mb-6">
        It covers skiing, golf, climbing, and mountain biking so far. Each
        hobby has its own filters, such as vertical drop for ski areas or
        public access for golf courses, and you can ask for more than one
        place in range. Clicking an overlap gives links to homes for sale
        around it on Zillow and Redfin.
      </p>
      <p className="mb-6">
        There is no account to create. The whole search is stored in the
        page&apos;s address, so sharing one means copying the link.
      </p>
      <figure className="my-10">
        <Image
          width={1920}
          height={1200}
          src="/vennvillage-homes.png"
          alt="Venn Village showing only the overlap near Salida, Colorado, with links to homes for sale on Zillow and Redfin"
          sizes="(min-width: 768px) 672px, 100vw"
          className={imageClass}
        />
        <figcaption>
          Showing only the overlap, with links to homes in the selected area
        </figcaption>
      </figure>

      <h2>Keeping the map fast</h2>
      <p className="mb-6">
        The obvious approach is to draw a circle around every place and merge
        them. With more than 16,000 golf courses, that took up to 9.6 seconds
        for golf alone. Instead, the app lays a grid over the visible map and
        measures the distance from each point to the nearest matching place,
        which takes well under a second.
      </p>
      <p className="mb-6">
        Those distances don&apos;t change when you adjust a radius, so moving
        a slider only redraws the outline. The work runs in web workers, one
        per hobby, which keeps the map responsive. The tradeoff is that edges
        are approximate when zoomed out and sharpen as you zoom in. Distances
        are straight lines, not drive times.
      </p>
      <figure className="my-10">
        <Image
          width={1920}
          height={1200}
          src="/vennvillage-us.png"
          alt="Venn Village map of the whole United States with the same three hobbies and their overlaps in gold"
          sizes="(min-width: 768px) 672px, 100vw"
          className={imageClass}
        />
        <figcaption>The same search across the country</figcaption>
      </figure>

      <h2>Making open data usable</h2>
      <p className="mb-6">
        The places come from{" "}
        <a href="https://openskimap.org" target="_blank">
          OpenSkiMap
        </a>
        ,{" "}
        <a href="https://opengolfapi.org" target="_blank">
          OpenGolfAPI
        </a>
        ,{" "}
        <a href="https://openbeta.io" target="_blank">
          OpenBeta
        </a>
        , and{" "}
        <a href="https://www.openstreetmap.org/copyright" target="_blank">
          OpenStreetMap
        </a>
        , and much of the work was deciding what counts as one place. The
        climbing source lists about 35,000 separate walls and boulders, which
        the import gathers into about 12,000 crags. Mountain bike trails are
        grouped into trail systems the same way, and neighboring listings of
        one resort or golf club count once.
      </p>
      <p className="mb-6">
        Coverage depends on the people who maintain each source, so some
        places are missing. Where a source doesn&apos;t say something, the
        app treats it as unknown instead of guessing.
      </p>

      <h2>Technology</h2>
      <p className="mb-6">
        The app is built with{" "}
        <a href="https://nextjs.org" target="_blank">
          Next.js
        </a>
        , React, TypeScript, and{" "}
        <a href="https://tailwindcss.com" target="_blank">
          Tailwind CSS
        </a>
        . The map uses{" "}
        <a href="https://maplibre.org" target="_blank">
          MapLibre GL
        </a>{" "}
        with background tiles from{" "}
        <a href="https://openfreemap.org" target="_blank">
          OpenFreeMap
        </a>
        . There is no database: each hobby is a static file, and the browser
        does the calculations. Each hobby is also described by a single
        configuration file, which the filters, map layers, and shareable links
        are built from.
      </p>
      <p>Supporting libraries and tools:</p>
      <ul>
        <li>d3-contour</li>
        <li>Vitest</li>
        <li>Playwright</li>
        <li>ESLint</li>
        <li>Vercel</li>
      </ul>
    </WriteUp>
  );
}

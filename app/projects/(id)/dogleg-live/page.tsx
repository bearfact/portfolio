import type { Metadata } from "next";
import DoglegScreens from "@/app/ui/dogleg-screens";
import WriteUp from "@/app/ui/write-up";

export const metadata: Metadata = {
  title: "Dogleg Live",
  description:
    "How I built Dogleg Live, a mobile-first app for running golf tournaments with live scoring and leaderboards.",
};

export default function Page() {
  return (
    <WriteUp
      slug="dogleg-live"
      date="Sep 2026"
      site={{ href: "https://dogleg.live", label: "dogleg.live" }}
    >
      <div className="mb-10">
        <DoglegScreens />
      </div>
      <h2>Overview</h2>

      <p className="lead mb-6">
        Dogleg Live is a mobile-first web app I built that lets a group of
        golfers run its own tournament from a phone. Organizers create the
        event and invite players, everyone enters scores as they play, and
        the leaderboard updates live.
      </p>
      <p className="mb-6">
        It succeeds FISO Golf, an earlier project of mine. A tournament
        can span multiple rounds, courses, and teams, and the app supports
        scramble, shamble, best ball, best splits, and stroke play
        scoring. Organizers invite players with a shareable code, assign
        teams, and manage each round.
      </p>
      <p className="mb-6">
        Dogleg Live is a Progressive Web App, so players can add it to
        their phone&apos;s home screen and open it quickly on the course.
        Between tournaments, they can review their all-time scoring
        history, including score distribution and average score by par.
      </p>
      {/* Phones already show this screenshot full width at the top. */}
      <figure className="my-10 hidden sm:block">
        <img
          className="w-full max-w-2xl mx-auto mb-4 rounded-lg"
          src="/dogleg-dash.jpeg"
          alt="Dogleg Live tournament page showing the team leaderboard and four rounds"
        />
        <figcaption>The tournament page, with live team standings</figcaption>
      </figure>

      <h2>Technology</h2>
      <p className="mb-6">
        The front end is built with{" "}
        <a href="https://nextjs.org" target="_blank">
          Next.js
        </a>{" "}
        (App Router, Turbopack), with{" "}
        <a href="https://trpc.io" target="_blank">
          tRPC
        </a>{" "}
        for the API layer and{" "}
        <a href="https://orm.drizzle.team" target="_blank">
          Drizzle ORM
        </a>{" "}
        for the database. Data, authentication, and live score updates
        run on{" "}
        <a href="https://supabase.com" target="_blank">
          Supabase
        </a>{" "}
        (Postgres, Auth, and Realtime). Styling is handled with{" "}
        <a href="https://tailwindcss.com" target="_blank">
          Tailwind CSS
        </a>
        , and the app is installable as a PWA via{" "}
        <a
          href="https://github.com/DuCanhGH/next-pwa"
          target="_blank"
        >
          next-pwa
        </a>
        . Course and tee data comes from the{" "}
        <a href="https://www.golfcourseapi.com" target="_blank">
          Golf Course API
        </a>
        .
      </p>

      <p className="">Supporting libraries and tools:</p>
      <ul>
        <li>@tanstack/react-query</li>
        <li>zod</li>
        <li>Font Awesome</li>
        <li>Vitest</li>
        <li>ESLint / Prettier</li>
        <li>GitHub Actions (CI)</li>
      </ul>
    </WriteUp>
  );
}

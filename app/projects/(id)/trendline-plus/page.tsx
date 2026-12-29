import type { Metadata } from "next";
import Image from "next/image";
import TrendlineScreens from "@/app/ui/trendline-screens";
import WriteUp from "@/app/ui/write-up";

export const metadata: Metadata = {
  title: "Trendline +",
  description:
    "How I built Trendline +, a simplified golf scoring and stat tracking app that works entirely offline.",
};

export default function Page() {
  return (
    <WriteUp
      slug="trendline-plus"
      date="Dec 2026"
    >
      <div className="mb-10">
        <TrendlineScreens />
      </div>
      <h2>What is it?</h2>
      <p className="mb-6">
        Trendline + is a simplified golf scoring and stat tracking app.
        Instead of a full scorecard, it asks a few quick questions on each
        hole: did you hit the fairway and the green, did you two-putt or
        get up and down, and did you make a critical blunder or a poor
        decision?
      </p>
      <p className="mb-6">
        Good results add points and mistakes subtract them, so a round comes down to one
        number. The round summary compares every stat with a target, and
        the trends screen shows whether each one is improving or declining
        over the last 5, 10, or 20 rounds.
      </p>

      <h2>Where the shots go</h2>
      <p className="mb-6">
        A missed green is more useful to know about when you know which
        side you missed on. Tee shots are recorded as left, hit, or right,
        and approaches on a round target: long left, long right, short
        left, short right, or a hit in the center. One tap records both
        the location and the hit or miss, and the patterns show up over
        time.
      </p>
      <figure className="my-10">
        <Image
          width={1080}
          height={2400}
          src="/trendline-green-locations.png"
          alt="Trendline + greens in regulation trend with a round target showing the share of approach shots finishing in each area"
          sizes="288px"
          className="mb-4 h-auto w-72 rounded-lg border border-gray-700"
        />
        <figcaption>
          Approach shot locations over the last 10 rounds
        </figcaption>
      </figure>

      <h2>Technology</h2>
      <p className="mb-6">
        The app is built with{" "}
        <a href="https://flutter.dev" target="_blank">
          Flutter
        </a>{" "}
        and runs on Android. It works entirely offline, with no account to
        create and no permissions to grant. Rounds are stored on the phone
        in a SQLite database, using{" "}
        <a href="https://drift.simonbinder.eu" target="_blank">
          drift
        </a>
        , and carry over to a new phone through the device&apos;s own
        backup.
      </p>
      <p className="mb-6">
        The scoring and trend rules are plain Dart, separate from the
        interface, so they can be tested on their own. Automated tests
        also check text contrast in the light and dark themes.
      </p>
    </WriteUp>
  );
}

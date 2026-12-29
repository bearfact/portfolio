import clsx from "clsx";
import Image from "next/image";

const imageClass = "h-auto w-full rounded-lg border border-gray-700";

/**
 * The three Dogleg Live screenshots. Column widths follow each image's aspect
 * ratio (width / height), so images sharing a row come out the same height.
 * Phones get the leaderboard full width with the other two below it.
 */
export default function DoglegScreens({ className }: { className?: string }) {
  return (
    <div
      className={clsx(
        "grid w-full max-w-[1070px] grid-cols-[0.859fr_0.946fr] gap-2 sm:grid-cols-[0.664fr_0.859fr_0.946fr] sm:gap-4",
        className
      )}
    >
      <Image
        width={856}
        height={1290}
        src="/dogleg-dash.jpeg"
        alt="Dogleg Live tournament page showing the team leaderboard and four rounds"
        sizes="(min-width: 640px) 280px, 100vw"
        className={clsx(imageClass, "col-span-2 sm:col-span-1")}
      />
      <Image
        width={1010}
        height={1176}
        src="/dogleg-login.jpeg"
        alt="Dogleg Live login screen with email and Google sign-in"
        sizes="(min-width: 640px) 360px, 50vw"
        className={imageClass}
      />
      <Image
        width={1000}
        height={1057}
        src="/dogleg-stats.jpeg"
        alt="Dogleg Live stats page showing score distribution and average score by par"
        sizes="(min-width: 640px) 400px, 50vw"
        className={imageClass}
      />
    </div>
  );
}

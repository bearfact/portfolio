import type { Metadata } from "next";
import Image from "next/image";
import BlockTitle from "../ui/block-title";
import DigShaft from "../ui/dig-shaft";
import DoglegScreens from "../ui/dogleg-screens";
import Project from "../ui/project";
import { PROJECT_COLORS } from "../ui/project-colors";
import ProjectSection, { digColumn } from "../ui/project-section";
import TrendlineScreens from "../ui/trendline-screens";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Teams I've led and products I've built, from Green Chef and RedJade to the side projects Dogleg Live, Trendline +, and Venn Village.",
};

export default function Page() {
  return (
    <div className="overflow-x-clip">
      <main>
        <div className={digColumn}>
          {/* On small screens the worker stands on the title. */}
          {/* 770px makes the blocks the same size as in the homepage title. */}
          <div className="max-w-[770px] pt-48 lg:pt-32">
            <BlockTitle text="Projects" />
          </div>
        </div>
        <div className="relative mt-2">
          <ProjectSection
            id="employment-history"
            title="Employment History"
            layer={1}
          >
            <Project
              href="/projects/hellofresh"
              title={"Green Chef\u00a0/ HelloFresh"}
              desc="An organic meal kit service owned by HelloFresh. I joined as a Staff Engineer to stabilize the platform and became Director of Engineering after the Boulder team grew from 10 to 30 people."
              action="Read the write-up"
              color={PROJECT_COLORS.hellofresh}
              className="md:col-span-7"
            />
            <Project
              href="/projects/redjade"
              title="RedJade"
              desc="Software for running sensory tests and analyzing the results, used by some of the most prominent food and beverage companies. I joined at the start, with responsibility for all the technical decisions, and stayed until the company was sold in 2018."
              action="Read the write-up"
              color={PROJECT_COLORS.redjade}
              className="md:col-span-5"
            />
          </ProjectSection>
          <ProjectSection id="side-projects" title="Side Projects" layer={2}>
            <Project
              href="/projects/dogleg-live"
              title="Dogleg Live"
              desc="A mobile-first app I built for running golf tournaments: invite players, enter scores on the course, and follow a live leaderboard. Built with Next.js, tRPC, Drizzle ORM, Supabase, and Tailwind CSS."
              action="Read the write-up"
              color={PROJECT_COLORS.dogleg}
              images={<DoglegScreens />}
              className="md:col-span-12"
            />
            <Project
              href="/projects/trendline-plus"
              title="Trendline +"
              desc="A simplified golf scoring and stat tracking app I built for my phone. Answer a few quick questions per hole, then see where shots finish and which parts of your game are improving. Built with Flutter, Dart, and SQLite."
              action="Read the write-up"
              color={PROJECT_COLORS.trendline}
              images={<TrendlineScreens />}
              imagesBeside
              className="md:col-span-12"
            />
            <Project
              href="/projects/vennvillage"
              title="Venn Village"
              desc="A map I built for finding where to live based on what you like to do. Pick your hobbies, set a distance for each, and see where in the United States they all overlap. Built with Next.js, TypeScript, MapLibre GL, and Tailwind CSS."
              action="Read the write-up"
              color={PROJECT_COLORS.vennvillage}
              images={
                <Image
                  width={1920}
                  height={1200}
                  src="/vennvillage-colorado.png"
                  alt="Venn Village map of Colorado with gold areas where skiing, golf and mountain biking are all in range"
                  sizes="(min-width: 1280px) 720px, 100vw"
                  className="h-auto w-full rounded-lg border border-gray-700"
                />
              }
              imagesBeside
              className="md:col-span-12"
            />
          </ProjectSection>
          <ProjectSection id="consulting" title="Consulting" layer={3}>
            <Project
              href="https://solidratio.com"
              title="Solid Ratio"
              desc="An analytics app I built that brings Amazon and Shopify sales data together in one place. Built with React, MobX, Node.js, Sequelize, Postgres, and AWS Lambda."
              action="Visit solidratio.com"
              color={PROJECT_COLORS.solidRatio}
              images={
                <Image
                  width={800}
                  height={600}
                  src="/solid-ratio.png"
                  alt="Solid Ratio retention dashboard with charts of new and returning customer sales"
                  className="h-auto w-full"
                />
              }
              className="md:col-span-7"
            />
            <Project
              href="https://shinesty.com"
              title="Shinesty.com"
              desc="I rebuilt Shinesty's Shopify storefront, moving it from Liquid templates to React. Built with Next.js, Apollo/GraphQL, and custom Tailwind CSS components."
              action="Visit shinesty.com"
              color={PROJECT_COLORS.shinesty}
              className="md:col-span-5 md:self-start"
            />
          </ProjectSection>
          <DigShaft />
        </div>
      </main>
    </div>
  );
}

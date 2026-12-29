import type { Metadata } from "next";
import WriteUp from "@/app/ui/write-up";

export const metadata: Metadata = {
  title: "Green Chef / HelloFresh",
  description:
    "How I went from stabilizing Green Chef's platform as a Staff Engineer to leading engineering as Director, after the Boulder team tripled.",
};

export default function Page() {
  return (
    <WriteUp
      slug="hellofresh"
      date="May 2018 – Jun 2021"
    >
      <div className="mb-10 flex gap-4">
        <figure className="w-1/2">
          <img
            className="w-full"
            src="/HelloFresh-logo.png"
            alt="HelloFresh logo"
          />
        </figure>
        <figure className="w-1/2">
          <img
            className="w-full"
            src="/green-chef.jpg"
            alt="Green Chef logo"
          />
        </figure>
      </div>
      <h2>Overview</h2>
      <p className="lead mb-4">
        I joined HelloFresh in 2018, shortly after it acquired Green Chef,
        an organic meal kit delivery service and the first to offer a keto
        meal plan. I was hired as a Staff Engineer to stabilize the Green
        Chef platform and was later promoted to Director of Engineering.
      </p>
      <p className="mb-8">
        A single Node.js API handled order processing, user and
        subscription management, product forecasting, and fulfillment
        planning. Order processing and shipment fulfillment regularly
        needed manual intervention, and the Angular 1.x front end had
        hard-to-trace bugs and little observability.
      </p>
      <h2>Stabilizing order processing</h2>
      <p className="mb-8">
        I started with order processing, where the business logic was
        convoluted and spread across multiple files. I mapped how an order
        moved through the system, refactored the code for readability,
        fixed the common errors that had required manual correction, and
        added logging and monitoring. I also introduced a worker process
        built on BullMQ. The job queue made orders and fulfillment much
        easier to manage and became a valuable part of the team&apos;s
        toolkit.
      </p>
      <h2>Setting priorities with a small team</h2>
      <p className="mb-8">
        With a small team and a long list of problems, I prioritized the
        issues that directly affected customers or slowed the team down
        the most. We improved test coverage, monitoring, and
        observability, which gave the team the confidence to change the
        platform and add features. We also began paying down technical
        debt, replacing outdated code with something easier to maintain.
      </p>
      <h2>Leading engineering as Director</h2>
      <p className="mb-4">
        The Boulder office grew from 10 to 30 engineers, QA engineers, and
        product managers, which allowed us to stabilize the platform and
        deliver new features at the same time. I was promoted to Director
        of Engineering, overseeing the DevOps, Platform, SRE, Core API,
        and Internal Applications teams.
      </p>
      <p className="mb-4">Over the following year, we:</p>
      <ul className="mb-4 list-disc space-y-2 pl-6">
        <li>
          Built a standard set of platform tools for developing and
          deploying services extracted from the monolith.
        </li>
        <li>
          Built a new fulfillment and shipping system, using a strategy
          pattern to support multiple shipping label providers.
        </li>
        <li>
          Replaced the Angular 1.x front end with React and Next.js,
          improving performance, accessibility, and GDPR compliance.
        </li>
        <li>
          Developed new forecasting models, gave customers more
          flexibility in product selection and quantity, and streamlined
          signup.
        </li>
      </ul>
      <p className="mb-8">
        These changes raised our average order value and grew our active
        user base 5x.
      </p>
      <h2>Architecture across brands</h2>
      <p className="mb-4">
        In my last year I worked on architecture across the whole company,
        partnering with engineers in New York, Berlin, Toronto, and Sydney
        on solutions that every brand could use. I contributed to a global
        authentication and user management solution and shared what we had
        learned from Green Chef&apos;s shipping and fulfillment platform
        with other teams. I also worked on unifying the menu management
        service to support a white-label mobile and front-end application
        that the Canada team was developing.
      </p>
      <p className="mb-8">
        I left in 2021, having accomplished what I set out to do. I&apos;m
        proud of the platform and the team we built, and prouder still
        that people I mentored have gone on to do great work at HelloFresh
        and other companies around the world.
      </p>
      <h2>Technologies</h2>
      <div className="flex flex-wrap justify-start gap-x-4">
        <span className="text-xl font-bold">Next.js</span>
        <span>React</span>
        <span>Node.js</span>
        <span className="text-xl font-bold">TypeScript</span>
        <span>Express</span>
        <span>Go</span>
        <span className="text-xl font-bold">Postgres</span>
        <span>MongoDB</span>
        <span className="text-xl font-bold">AWS</span>
        <span>RabbitMQ</span>
        <span>Redis</span>
        <span>CircleCI</span>
        <span className="text-xl font-bold">Terraform</span>
        <span>Redshift</span>
        <span>Python</span>
      </div>
    </WriteUp>
  );
}

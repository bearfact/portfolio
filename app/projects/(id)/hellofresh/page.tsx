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
      <h2>A big hill to climb...</h2>

      <p className="lead mb-4">
        I joined HelloFresh in 2018, just after it acquired Green Chef, an
        organic meal kit delivery service and the first to offer a keto
        meal plan.
      </p>
      <p className="mb-8">
        I was hired as a Staff Engineer to stabilize the Green Chef
        platform. A single Node.js API handled order processing, user and
        subscription management, product forecasting, and fulfillment
        planning. It was in disrepair, and order processing and shipment
        fulfillment in particular needed manual intervention. The Angular
        1.x front end had elusive bugs and lacked observability. None of
        this is unusual at a startup, and I might have been guilty of it
        myself had I not stayed around long enough to see my own products
        mature. There is always a reason things are the way they are, and
        problems like these are a chance to learn.
      </p>
      <h2>
        Fighting the scariest dragon first...
      </h2>
      <p className="mb-8">
        I started with order processing. The business logic was convoluted
        and scattered across multiple files, so I mapped the process to
        understand how an order moved through it. Then I refactored the
        code to make it readable and remove the common errors that needed
        manual fixes, and added logging and monitoring. The process soon
        ran smoothly, and I could move on to the next challenge. Along the
        way I introduced a worker process built on BullMQ. That job queue
        made orders and fulfillment much easier to manage and became a
        valuable part of our team&apos;s toolkit.
      </p>
      <h2>
        Pull the weed in front of you...
      </h2>
      <p className="mb-8">
        In the early days we were a small team with many problems, and
        deciding what came first was hard. I prioritized whatever directly
        affected customers or caused the team the most difficulty. That
        led us to improve test coverage, monitoring, and observability,
        which gave the team the confidence to change the platform and add
        features. We also began paying down technical debt, replacing
        outdated code with something easier to maintain.
      </p>
      <h2>
        A roadmap and a full tank of gas...
      </h2>
      <p className="mb-4">
        Our Boulder office grew quickly, from 10 to 20 and then 30
        engineers, QA engineers, and product managers. With more people,
        we could stabilize the platform and add new
        features. I was then promoted to Director of Engineering, overseeing the DevOps,
        Platform, SRE, Core API, and Internal Applications teams.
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
          Replaced the Angular 1.x front end with React and Next.js, with
          significantly better performance and compliance than other
          HelloFresh brand applications.
        </li>
        <li>
          Developed new forecasting models, gave customers more
          flexibility in product selection and quantity, and streamlined
          signup.
        </li>
      </ul>
      <p className="mb-8">
        These changes raised our average order value and grew our
        active user base 5x.
      </p>
      <h2>A global perspective...</h2>
      <p className="mb-4">
        In my last year at HelloFresh I worked on architecture across the
        whole company. With engineers from NYC, Berlin, Toronto, and
        Sydney, I looked for solutions that every brand could use. I
        worked on a global authentication and user management solution,
        shared what we had learned from Green Chef&apos;s shipping and
        fulfillment platform with other teams, and found ways to unify the
        menu management service to support a white-label mobile and
        front-end application our Canada team was developing.
      </p>
      <p className="mb-8">
        I left in 2021, having accomplished what I set out to do and
        ready for a new challenge. I&apos;m proud of the work I did and
        the team I built. I&apos;m even prouder to see the people I
        mentored go on to do great things of their own at HelloFresh and
        other companies around the world.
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

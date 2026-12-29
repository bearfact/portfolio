import type { Metadata } from "next";
import WriteUp from "@/app/ui/write-up";

export const metadata: Metadata = {
  title: "RedJade",
  description:
    "How I helped build RedJade's sensory-testing software from the ground up, from its first analysis tool to the company's sale in 2018.",
};

export default function Page() {
  return (
    <WriteUp
      slug="redjade"
      date="Dec 2013 – Mar 2018"
    >
      <div className="mb-10">
        <figure>
          <img
            className="w-full max-w-sm"
            src="/redjade.jpg"
            alt="RedJade logo"
          />
        </figure>
      </div>
      <h2>Overview</h2>
      <p className="lead mb-8">
        In late 2013 I met the two owners of a sensory testing company
        with a few physical testing locations in the U.S. They wanted
        software to manage their tests and data, and believed it could
        replace their existing business model by letting clients run tests
        themselves. I joined at the start, with responsibility for all the
        technical decisions, and helped build the product from the ground
        up until the company was sold in 2018.
      </p>
      <h2>Getting a first product to market</h2>
      <p className="mb-8">
        Our first product was an analysis tool. It took an Excel file of
        test data, ran common statistical analyses along with quantitative
        descriptive analysis (QDA) and principal component analysis (PCA),
        and generated a PDF report. Sensory professionals could also
        explore the results on screen and rerun the analysis without
        particular subjects or products. Its scope was
        limited, but it let us reach customers and start earning revenue. That
        revenue proved there was a market and let us start building the
        full platform.
      </p>
      <h2>Building on expert feedback</h2>
      <p className="mb-8">
        Our early customers included some of the most prominent companies
        in the food and beverage industry. Feedback from their experienced
        sensory professionals helped us improve the analysis tool and
        decide what to build next.
      </p>
      <h2>Expanding into a full platform</h2>
      <p className="mb-4">
        With the analysis tool established, we moved on to collecting the
        data. We built four products:
      </p>
      <ul className="mb-8 list-disc space-y-2 pl-6">
        <li>
          <strong>Survey authoring:</strong>{" "}
          multiple languages, custom logic and branching, and a variety of
          question types.
        </li>
        <li>
          <strong>Survey collection:</strong>{" "}
          in-person, online, and mobile responses.
        </li>
        <li>
          <strong>Lab and kitchen management:</strong>{" "}
          sample delivery and data collection, with precisely timed
          prompts to keep results accurate.
        </li>
        <li>
          <strong>Project management:</strong>{" "}
          guided setup of tests, products, subjects, and surveys, then a
          dashboard to follow progress and results.
        </li>
      </ul>
      <h2>Adding participant recruiting</h2>
      <p className="mb-8">
        Sensory tests need anywhere from 12 to 200 participants, so we
        used our survey authoring and collection tools as the basis for a
        recruiting product. Clients set demographic quotas, wrote
        surveys to fill them, sent email campaigns, and followed
        scripts for follow-up phone calls. The demographics fed into the
        test data, so clients could break down their results in ways they
        could not before. Recruiting was not part of our original plan,
        but it was the product that attracted potential buyers.
      </p>
      <h2>Acquisition</h2>
      <p className="mb-8">
        In 2018, after considering offers for all or parts of the company,
        we sold to a leader in the sensory industry. By then our clients
        included the largest food, beverage, and consumer packaged
        goods companies. Products tested on our platform had reached the
        market, and we had given universities a free tool for their food
        science curriculum.
      </p>
      <h2>Technologies</h2>
      <div className="flex flex-wrap justify-start gap-x-4">
        <span className="text-xl font-bold">Angular</span>
        <span>JavaScript</span>
        <span className="text-xl font-bold">Ruby on Rails</span>
        <span>Postgres</span>
        <span className="text-xl font-bold">AWS</span>
        <span>RabbitMQ</span>
        <span>Redis</span>
        <span className="text-xl font-bold">R</span>
        <span>D3</span>
        <span>Ansible</span>
      </div>
    </WriteUp>
  );
}

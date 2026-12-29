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
      <h2>
        Unexpected opportunities...
      </h2>

      <p className="lead mb-8">
        In late 2013 I met two people who owned a sensory testing company
        with a few physical testing locations in the U.S. They wanted
        software to manage their tests and data, and believed it could
        replace their current business model by letting clients run tests
        themselves. It was a chance to build something brand new, from the
        ground up, with the freedom to make all the technical decisions. I
        didn&apos;t need any more convincing.
      </p>
      <h2>
        Start small and get to market...
      </h2>
      <p className="mb-8">
        Our first product was an analysis tool. It took an Excel file of
        test data, ran common statistical analyses along with quantitative
        descriptive analysis (QDA) and principal component analysis (PCA),
        and generated a PDF report. Sensory professionals could also
        explore the results on screen and rerun the analysis without
        particular subjects or products. It was limited, but we could get
        it to customers and start earning revenue. That revenue proved
        there was a market and let us start building the platform we had
        envisioned.
      </p>
      <h2>
        Get feedback you trust and iterate...
      </h2>
      <p className="mb-8">
        We got the product into the hands of some of the most prominent
        companies in the food and beverage industry. Their sensory
        professionals were experienced and knowledgeable, and their
        feedback helped us improve the analysis tool and plan what to
        build next.
      </p>
      <h2>
        Jumping all the way in...
      </h2>
      <p className="mb-4">
        With the analysis tool a success, we moved on to collecting the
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
      <h2>
        A surprise winner and interested buyers...
      </h2>
      <p className="mb-4">
        The surprise was a recruiting tool. It wasn&apos;t critical to our
        vision, but these tests need anywhere from 12 to 200
        participants.
        Because we already had survey authoring and collection, we could
        build a recruiting tool with more general uses. Clients set
        demographic quotas, wrote surveys to fill them, sent email blasts,
        and followed scripts for follow-up phone calls. The demographics
        fed into the test data, so clients could slice their results in
        ways they never could before. This was the tool that caught the
        eye of a few interested buyers.
      </p>
      <p className="mb-8">
        In 2018, after considering offers for all or parts of the company,
        we sold to a leader in the sensory industry with a vision for the
        future of sensory testing. By then we had clients from the
        largest food, beverage, and consumer packaged goods companies. We
        had seen products tested on our platform reach the market, and had
        given universities a free tool for their food science curriculum.
        After many years of high excitement and high stress, I took a
        much-needed break from software development before deciding on my
        next chapter.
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

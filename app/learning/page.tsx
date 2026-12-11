import type { Metadata } from "next";
import PageIntro from "../components/page-intro";

export const metadata: Metadata = {
  title: "Learning | Little Rock Learning Centre",
  description:
    "Explore Playgroup, PP1, PP2 and Grades 1–3 at Little Rock Learning Centre in Kisumu.",
};

const stages = [
  {
    number: "01",
    label: "Playgroup",
    age: "A first step into learning",
    description:
      "A warm introduction to a school community, with room for little learners to play, explore and find their feet.",
    icon: "✿",
  },
  {
    number: "02",
    label: "PP1 & PP2",
    age: "Growing curious minds",
    description:
      "Early learning brings stories, discovery and new friendships together as children build confidence and curiosity.",
    icon: "✳",
  },
  {
    number: "03",
    label: "Grades 1–3",
    age: "Ready for what comes next",
    description:
      "A supportive next chapter where learners keep asking questions, developing skills and discovering what they can do.",
    icon: "✦",
  },
];

export default function LearningPage() {
  return (
    <main className="interior-page">
      <div className="interior-wrap">
        <PageIntro
          accent="one discovery at a time."
          description="From a first day at Playgroup to the primary years, children deserve a caring place to explore, learn and grow."
          eyebrow="Learning at Little Rock"
          title="Every big idea starts small."
        />
        <section aria-label="Learning stages" className="stage-grid">
          {stages.map((stage) => (
            <article className="stage-card" key={stage.number}>
              <div className="stage-topline">
                <span>{stage.number}</span>
                <span aria-hidden="true">{stage.icon}</span>
              </div>
              <p>{stage.age}</p>
              <h2>{stage.label}</h2>
              <p className="stage-description">{stage.description}</p>
            </article>
          ))}
        </section>
        <p className="learning-footnote">
          Every child is different. Speak with our team to learn more about
          finding the right starting point.
        </p>
        <a className="button button-primary" href="/contact">
          Talk to our team <span aria-hidden="true">↗</span>
        </a>
      </div>
    </main>
  );
}

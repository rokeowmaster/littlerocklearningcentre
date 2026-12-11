import type { Metadata } from "next";
import PageIntro from "../components/page-intro";

export const metadata: Metadata = {
  title: "Our story | Little Rock Learning Centre",
  description:
    "Discover the values behind Little Rock Learning Centre in Kisumu: play, learning, curiosity and a safe, nurturing environment.",
};

const principles = [
  {
    number: "01",
    title: "Play with purpose",
    text: "Children make sense of the world through play. We make room for joyful exploration and discovery.",
  },
  {
    number: "02",
    title: "Learning that grows",
    text: "From first steps in early learning to the primary years, we meet children where they are and encourage what comes next.",
  },
  {
    number: "03",
    title: "Care at every step",
    text: "A safe, nurturing environment helps children feel at home, grow in confidence and become part of a community.",
  },
];

export default function AboutPage() {
  return (
    <main className="interior-page">
      <div className="interior-wrap">
        <PageIntro
          accent="together."
          description="Little Rock Learning Centre is a place for bright beginnings in Kisumu. Our promise is simple: play, learn and discover—together."
          eyebrow="Our story"
          title="Little learners."
        />
        <section aria-label="Our values" className="principle-list">
          {principles.map((principle) => (
            <article className="principle-row" key={principle.number}>
              <span className="principle-number">{principle.number}</span>
              <h2>{principle.title}</h2>
              <p>{principle.text}</p>
            </article>
          ))}
        </section>
        <div className="interior-cta">
          <div>
            <span className="eyebrow">Come see for yourself</span>
            <h2>A bright beginning can start with a hello.</h2>
          </div>
          <a className="button button-primary" href="/contact">
            Get in touch <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </main>
  );
}

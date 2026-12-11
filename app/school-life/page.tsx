import type { Metadata } from "next";
import PageIntro from "../components/page-intro";

export const metadata: Metadata = {
  title: "School life | Little Rock Learning Centre",
  description:
    "Discover the Little Rock approach to learning through play, creative exploration and a safe, caring school community.",
};

const experiences = [
  {
    title: "Time to explore",
    description:
      "Little questions can lead to big discoveries. Curiosity, play and trying something new all have a place here.",
    label: "Discover",
  },
  {
    title: "Learning together",
    description:
      "Friendship and belonging help children feel at ease as they learn, share and grow with others.",
    label: "Belong",
  },
  {
    title: "A caring environment",
    description:
      "Children thrive when they feel safe and supported. We put care at the heart of every new beginning.",
    label: "Feel at home",
  },
];

export default function SchoolLifePage() {
  return (
    <main className="interior-page">
      <div className="interior-wrap">
        <PageIntro
          accent="one little moment at a time."
          description="A school day is made of many small moments: a new idea, a shared story, a brave first try. That’s where a love of learning begins."
          eyebrow="School life"
          title="Room to grow,"
        />
        <section aria-label="Life at Little Rock" className="life-grid">
          {experiences.map((item, index) => (
            <article className={`life-card life-card-${index + 1}`} key={item.label}>
              <span className="life-card-index">0{index + 1}</span>
              <span className="life-card-label">{item.label}</span>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <span aria-hidden="true" className="life-card-spark">
                {index === 0 ? "✳" : index === 1 ? "✦" : "♡"}
              </span>
            </article>
          ))}
        </section>
        <div className="life-bottom">
          <p>Play. Learn. Discover.</p>
          <a href="/contact">
            Come and meet us <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </main>
  );
}

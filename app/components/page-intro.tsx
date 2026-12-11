export default function PageIntro({
  eyebrow,
  title,
  accent,
  description,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
}) {
  return (
    <section className="page-intro">
      <p className="eyebrow">
        <span className="eyebrow-line" />
        {eyebrow}
      </p>
      <h1>
        {title}
        <br />
        <span>{accent}</span>
      </h1>
      <p className="page-intro-description">{description}</p>
    </section>
  );
}

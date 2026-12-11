import Image from "next/image";

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="18"
      viewBox="0 0 18 18"
      width="18"
    >
      <path
        d="M3.75 9h10.5m-4.5-4.5L14.25 9l-4.5 4.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="16"
      viewBox="0 0 16 16"
      width="16"
    >
      <path
        d="M13 6.67c0 3.33-5 7.33-5 7.33S3 10 3 6.67a5 5 0 1 1 10 0Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <circle cx="8" cy="6.5" r="1.6" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="16"
      viewBox="0 0 16 16"
      width="16"
    >
      <path
        d="m5.1 2.2 1.4 2.9-1.3 1.2a9.3 9.3 0 0 0 4.5 4.5l1.2-1.3 2.9 1.4-.5 2.5c-.1.5-.6.8-1.1.8A11.8 11.8 0 0 1 1.8 3.8c0-.5.3-1 .8-1.1l2.5-.5Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.4"
      />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 40 40">
      <path
        d="M20 11c-4-3-9-3-14-1v22c5-2 10-2 14 1m0-22c4-3 9-3 14-1v22c-5-2-10-2-14 1m0-22v22"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 40 40">
      <path
        d="M20 5v5m0 20v5M5 20h5m20 0h5M9.4 9.4l3.5 3.5m14.2 14.2 3.5 3.5m0-21.2-3.5 3.5m-14.2 14.2-3.5 3.5M20 14l2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 40 40">
      <path
        d="M20 33s-13-7.5-13-17a7 7 0 0 1 13-3.5A7 7 0 0 1 33 16c0 9.5-13 17-13 17Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
      <path
        d="M13 21h4l2-4 3 8 2-4h3"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

const values = [
  {
    icon: <BookIcon />,
    number: "01",
    title: "Quality early learning",
    description:
      "A warm start to learning, with the care and guidance every little learner deserves.",
  },
  {
    icon: <SparkIcon />,
    number: "02",
    title: "Curiosity in action",
    description:
      "Room to play, ask questions, try new things and discover something wonderful.",
  },
  {
    icon: <HeartIcon />,
    number: "03",
    title: "Growing together",
    description:
      "A safe, nurturing environment where each child can grow with confidence.",
  },
];

export default function Home() {
  return (
    <>
      <main>
        <section aria-labelledby="hero-heading" className="hero">
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">
                <span className="eyebrow-line" />
                A happy place to begin
              </p>
              <h1 id="hero-heading">
                Little steps.
                <br />
                <span>Bright futures.</span>
              </h1>
              <p className="hero-description">
                At Little Rock Learning Centre, big possibilities begin with
                little moments of play, discovery and belonging.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#learning">
                  Discover Little Rock <ArrowIcon />
                </a>
                <a className="button button-text" href="#contact">
                  Come say hello <span aria-hidden="true">↗</span>
                </a>
              </div>
              <div className="hero-note">
                <div className="note-avatars" aria-hidden="true">
                  <span>L</span>
                  <span>R</span>
                  <span>♡</span>
                </div>
                <p>
                  A little care goes
                  <br />
                  a long way.
                </p>
              </div>
            </div>

            <div className="hero-visual">
              <div aria-hidden="true" className="visual-orbit orbit-one" />
              <div aria-hidden="true" className="visual-orbit orbit-two" />
              <div className="visual-sun" aria-hidden="true" />
              <div className="crest-frame">
                <Image
                  alt="Little Rock Learning Centre crest: Play, Learn, Discover — Kisumu"
                  className="hero-crest"
                  height={520}
                  priority
                  src="/school-crest.png"
                  width={520}
                />
              </div>
              <div className="visual-label label-top">
                <span className="label-dot" />
                Play · learn · discover
              </div>
              <div className="visual-label label-bottom">
                <span className="label-icon">
                  <PinIcon />
                </span>
                <span>
                  <strong>Rooted in Kisumu</strong>
                  <small>Growing bright futures</small>
                </span>
              </div>
              <span aria-hidden="true" className="visual-sparkle sparkle-one">
                ✳
              </span>
              <span aria-hidden="true" className="visual-sparkle sparkle-two">
                ✦
              </span>
            </div>
          </div>
          <div aria-hidden="true" className="hero-hills">
            <span />
            <span />
            <span />
          </div>
        </section>

        <section aria-label="Our promise" className="promise-strip">
          <div className="promise-inner">
            <p>Every child has a bright future.</p>
            <span className="promise-star" aria-hidden="true">
              ✳
            </span>
            <p>Let&apos;s help them find it.</p>
            <a href="#about">
              Meet Little Rock <ArrowIcon />
            </a>
          </div>
        </section>

        <section aria-labelledby="learning-heading" className="learning-section" id="learning">
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-line" />
                The Little Rock way
              </p>
              <h2 id="learning-heading">
                Play today.
                <br />
                <span>Grow for life.</span>
              </h2>
            </div>
            <p className="section-intro">
              Childhood is full of firsts. We make space for each one—with
              thoughtful early learning, joyful exploration and a caring
              community around every child.
            </p>
          </div>

          <div className="values-grid">
            {values.map((value) => (
              <article className="value-card" key={value.number}>
                <div className="value-card-top">
                  <span className="value-icon">{value.icon}</span>
                  <span className="value-number">{value.number}</span>
                </div>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
                <span aria-hidden="true" className="value-rule" />
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="about-heading" className="about-section" id="about">
          <div className="about-copy">
            <p className="eyebrow eyebrow-light">
              <span className="eyebrow-line" />
              Building bright futures together
            </p>
            <h2 id="about-heading">
              A strong start
              <br />
              begins with <span>a little wonder.</span>
            </h2>
            <p>
              From the first new friend to the first big question, we believe
              the best learning happens when children feel safe, supported and
              free to explore.
            </p>
            <a className="button button-light" href="#contact">
              Get to know us <ArrowIcon />
            </a>
          </div>
          <div className="about-art">
            <div className="banner-frame">
              <Image
                alt="Little Rock Learning Centre's Play, Learn, Discover school banner with its Kisumu location and early learning values"
                className="school-banner"
                height={744}
                sizes="(max-width: 760px) 100vw, 48vw"
                src="/school-banner.png"
                width={2000}
              />
            </div>
            <span aria-hidden="true" className="about-art-sticker">
              Little
              <br />
              moments,
              <br />
              big meaning.
            </span>
          </div>
          <span aria-hidden="true" className="about-decoration decoration-one" />
          <span aria-hidden="true" className="about-decoration decoration-two" />
        </section>

        <section aria-labelledby="contact-heading" className="contact-section" id="contact">
          <div className="contact-copy">
            <p className="eyebrow">
              <span className="eyebrow-line" />
              Your next little step
            </p>
            <h2 id="contact-heading">
              Let&apos;s make room
              <br />
              for <span>what&apos;s possible.</span>
            </h2>
            <p>
              We&apos;d love to help you discover if Little Rock is the right
              place for your child. Give us a call or come visit us in Kisumu.
            </p>
          </div>
          <div className="contact-card">
            <div className="contact-card-heading">
              <span className="contact-card-icon">
                <PhoneIcon />
              </span>
              <span>
                <small>We&apos;re happy to help</small>
                <strong>Talk to our team</strong>
              </span>
            </div>
            <a href="tel:+254723825886">0723 825 886</a>
            <a href="tel:+254794704066">0794 704 066</a>
            <div className="contact-card-location">
              <PinIcon />
              Kisumu, Kenya
            </div>
          </div>
        </section>
      </main>

    </>
  );
}

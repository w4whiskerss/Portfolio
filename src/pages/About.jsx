import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ConveyorBelt from "../ConveyorBelt.jsx";
import { YOUTUBE } from "../YouTubeInfo.jsx";

const NAMES = ["W4", "Whiskers", "W4Whiskers", "Waws"];
const NAME_CYCLE_MS = 2600;

export default function About() {
  const [nameIndex, setNameIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNameIndex((index) => (index + 1) % NAMES.length);
    }, NAME_CYCLE_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <main className="about-page">
      <div className="about-content">
        <header className="about-header">
          <span className="about-kicker">mewo :D</span>
          <h1 className="about-title">
            Hi, I&apos;m{" "}
            <span className="about-title-name">
              <span className="about-name-sizer" aria-hidden="true">
                W4Whiskers
              </span>
              <span key={nameIndex} className="about-name-current">
                {NAMES[nameIndex]}
              </span>
            </span>
          </h1>
          <p className="about-lead">
            I&apos;m a self-taught creator. Most of my time goes into building
            websites, mods and plugins, and into drawing, which I love more than
            almost anything. My sleep schedule is honestly cooked: I should be in
            bed by 11 PM, but I&apos;m usually up until 1 to 3 AM. I&apos;m
            working on it. I&apos;m a 21-year-old guy, my favorite animal is a
            cat, and my favorite food is my aunt&apos;s chicken and rice. For
            fruit I can&apos;t pick just one, so it&apos;s watermelon, mango and
            grapes, though mango wins.
          </p>
        </header>
      </div>

      <div className="about-content stack-heading">
        <div className="about-section-heading">
          <h2 className="about-section-title">Things I mess with</h2>
          <span className="conveyor-hint">drag to scroll ←</span>
        </div>
      </div>

      <ConveyorBelt />

      <div className="about-content">
        <section className="about-section about-contact">
          <h2 className="about-section-title">Find me elsewhere</h2>
          <a
            className="about-cta"
            href={YOUTUBE.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit my YouTube
            <span aria-hidden="true">↗</span>
          </a>
          <div className="about-links">
            <a href="mailto:w4whiskerss@gmail.com">w4whiskerss@gmail.com</a>
            <a
              href="https://www.instagram.com/w4whiskers/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
            </a>
            <Link to="/home">Back home</Link>
          </div>
        </section>
      </div>
    </main>
  );
}

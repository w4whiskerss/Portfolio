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
            I’m a self-taught creator. I spend most of my time developing new
            websites, mods, and plugins, and drawing. I love to draw. My sleep
            schedule is officially cooked: I stay awake until 1–3 AM, even
            though I should be asleep by 11 PM. I’m trying to fix it. I’m a
            21-year-old male. My favorite animals are cats, and my favorite food
            is my aunt’s chicken and rice. I have three favorite fruits:
            watermelon, mango, and grapes. My favorite of the three is mango.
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

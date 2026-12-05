import { YOUTUBE } from "../YouTubeInfo.jsx";

export default function Channel() {
  return (
    <main className="about-page">
      <div className="about-content">
        <header className="about-header">
          <span className="about-kicker">coming soon</span>
          <h1 className="about-title">Channel</h1>
          <p className="about-lead">
            This page is still being built. In the meantime, every video I post
            lives over on YouTube: shorts, devlogs, and whatever else I&apos;m
            working on.
          </p>
          <div className="about-links">
            <a
              className="about-cta"
              href={YOUTUBE.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit my YouTube
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </header>
      </div>
    </main>
  );
}

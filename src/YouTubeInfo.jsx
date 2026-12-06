import { useLayoutEffect, useRef } from "react";
import { Glass } from "glisse";

export const YOUTUBE = {
  name: "W4Whiskers",
  handle: "@W4Whiskers",
  url: "https://youtube.com/@W4Whiskers",
  avatar: "/youtube-avatar.jpg",
  subscribers: "54",
  videos: "23",
  description: "Hi, I'm W4Whiskers, and this is my second channel. mewo :D",
  latest: [
    {
      id: "V6E1zqKRPlI",
      title: "Kal & Waws play Wordle! #minecraft #couple #shorts",
      url: "https://www.youtube.com/shorts/V6E1zqKRPlI",
    },
    {
      id: "PdU_xOVtiMg",
      title: "LIFE UPDATES",
      url: "https://www.youtube.com/watch?v=PdU_xOVtiMg",
    },
    {
      id: "uIvFam3BJ-4",
      title: "Applications Open | Averyn SMP #minecraft #elementals",
      url: "https://www.youtube.com/shorts/uIvFam3BJ-4",
    },
  ],
};

function thumbnail(id) {
  return `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
}

export default function YouTubeInfo({ phase = "open", onExited, onClose }) {
  const ref = useRef(null);
  const contentRef = useRef(null);

  useLayoutEffect(() => {
    const panel = ref.current;
    const content = contentRef.current;
    if (!panel || !content) return undefined;

    panel.style.right = "";
    const wrap = document.querySelector(".brand-wrap");
    const wrapRect = wrap.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = panel;

    // Keep the card onscreen, then grow its first frame from the logo itself.
    const edge = 12;
    let rect = panel.getBoundingClientRect();
    if (rect.left < edge) {
      panel.style.right = `${rect.left - edge}px`;
    } else if (rect.right > window.innerWidth - edge) {
      panel.style.right = `${rect.right - (window.innerWidth - edge)}px`;
    }
    rect = panel.getBoundingClientRect();

    const radius = Math.min(26, wrapRect.width / 2, wrapRect.height / 2);
    const cx = wrapRect.left + wrapRect.width / 2 - rect.left;
    const cy = wrapRect.top + wrapRect.height / 2 - rect.top;
    content.style.transformOrigin = `${cx}px ${cy}px`;
    panel.style.transformOrigin = `${cx}px ${cy}px`;

    const circle = `inset(${Math.max(0, cy - radius)}px ${Math.max(0, width - cx - radius)}px ${Math.max(0, height - cy - radius)}px ${Math.max(0, cx - radius)}px round ${radius}px)`;
    const full = "inset(0px 0px 0px 0px round 24px)";

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      panel.style.clipPath = full;
      content.style.opacity = "1";
      content.style.transform = "none";
      content.style.filter = "none";
      if (phase === "leaving") onExited?.();
      return undefined;
    }

    const leaving = phase === "leaving";
    const panelAnimation = panel.animate(
      leaving
        ? [{ clipPath: full }, { clipPath: circle }]
        : [{ clipPath: circle }, { clipPath: full }],
      {
        duration: leaving ? 340 : 460,
        easing: leaving
          ? "cubic-bezier(0.55, 0, 0.85, 0.36)"
          : "cubic-bezier(0.22, 1.2, 0.36, 1)",
        fill: "both",
      },
    );

    const contentAnimation = content.animate(
      leaving
        ? [
            { opacity: 1, transform: "scale(1)", filter: "blur(0px)" },
            { opacity: 0, transform: "scale(0.5)", filter: "blur(6px)" },
          ]
        : [
            { opacity: 0, transform: "scale(0.5)", filter: "blur(6px)" },
            { opacity: 1, transform: "scale(1)", filter: "blur(0px)" },
          ],
      {
        duration: leaving ? 190 : 300,
        delay: leaving ? 0 : 120,
        easing: leaving ? "ease-in" : "cubic-bezier(0.2, 0.9, 0.3, 1)",
        fill: "both",
      },
    );

    if (leaving) {
      panelAnimation.finished
        .then(() => onExited?.())
        .catch(() => {});
    }

    return () => {
      panelAnimation.cancel();
      contentAnimation.cancel();
    };
  }, [phase, onExited]);

  return (
    <Glass
      ref={ref}
      className="yt-panel"
      data-phase={phase}
      role="dialog"
      aria-label="YouTube channel info"
    >
      <div className="yt-content" ref={contentRef}>
        <button
          type="button"
          className="yt-close"
          aria-label="Close channel info"
          onClick={onClose}
        >
          ×
        </button>

        <div className="yt-header">
          <img className="yt-avatar" src={YOUTUBE.avatar} alt="" />
          <div className="yt-identity">
            <strong>{YOUTUBE.name}</strong>
            <span>{YOUTUBE.handle}</span>
          </div>
          <span className="yt-badge">YouTube</span>
        </div>

        <div className="yt-stats">
          <span>
            <b>{YOUTUBE.subscribers}</b> subscribers
          </span>
          <span>
            <b>{YOUTUBE.videos}</b> videos
          </span>
        </div>

        <p className="yt-description">{YOUTUBE.description}</p>

        <div className="yt-section-title">Latest uploads</div>
        <div className="yt-videos">
          {YOUTUBE.latest.map((video) => (
            <a
              key={video.id}
              href={video.url}
              target="_blank"
              rel="noreferrer"
              className="yt-video"
            >
              <img src={thumbnail(video.id)} alt="" />
              <span>{video.title}</span>
            </a>
          ))}
        </div>

        <a
          className="yt-visit"
          href={YOUTUBE.url}
          target="_blank"
          rel="noreferrer"
        >
          Visit channel <span aria-hidden="true">↗</span>
        </a>
      </div>
    </Glass>
  );
}

import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

const SPRITES = {
  forward: "/sprites/forward.webp",
  right: "/sprites/right.webp",
  downright: "/sprites/downright.webp",
  down: "/sprites/down.webp",
  downleft: "/sprites/downleft.webp",
  left: "/sprites/left.webp",
  leftup: "/sprites/leftup.webp",
  up: "/sprites/up.webp",
  upright: "/sprites/upright.webp",
};

const DIRECTIONS = [
  "right",
  "downright",
  "down",
  "downleft",
  "left",
  "leftup",
  "up",
  "upright",
];

const LINKS = [
  {
    label: "about",
    to: "/about",
    d: "M609 336 C651 267 699 207 748 225 C800 244 855 304 930 216",
    c2: [854, 312],
    end: [930, 216],
    labelAt: [939, 186],
  },
  {
    label: "channel",
    to: "/channel",
    d: "M385 409 C350 362 306 331 260 334 C210 337 171 342 123 280",
    c2: [208, 383],
    end: [123, 280],
    labelAt: [112, 261],
  },
  {
    label: "projects",
    to: "/projects",
    d: "M618 415 C681 470 739 483 767 420 C787 374 830 356 899 434",
    c2: [762, 301],
    end: [899, 434],
    labelAt: [901, 490],
  },
  {
    label: "art",
    to: "/art",
    d: "M363 435 C339 471 295 489 246 466 C192 441 137 422 86 498",
    c2: [112, 352],
    end: [86, 498],
    labelAt: [88, 536],
  },
];

function Wordmark() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;

    const tick = () => {
      x += (targetX - x) * 0.12;
      y += (targetY - y) * 0.12;
      el.style.setProperty("--wordmark-x", `${x.toFixed(2)}px`);
      el.style.setProperty("--wordmark-y", `${y.toFixed(2)}px`);

      if (Math.abs(targetX - x) > 0.1 || Math.abs(targetY - y) > 0.1) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
      }
    };

    const onMove = (event) => {
      targetX = (event.clientX / window.innerWidth - 0.5) * 24;
      targetY = (event.clientY / window.innerHeight - 0.5) * 16;
      if (!frame) frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className="home-wordmark" aria-hidden="true">
      {"W4WHISKERS".split("").map((letter, index) => (
        <span key={index} style={{ "--i": index }}>
          {letter}
        </span>
      ))}
    </div>
  );
}

function Sprite() {
  const ref = useRef(null);

  useEffect(() => {
    // Decode all directions once so a swap never waits on the network.
    const preloaded = Object.values(SPRITES).map((src) => {
      const image = new Image();
      image.decoding = "async";
      image.src = src;
      return image;
    });

    let centerX = window.innerWidth / 2;
    let centerY = window.innerHeight / 2;
    let radius = Math.min(window.innerWidth, window.innerHeight) * 0.12;
    let x = centerX;
    let y = centerY;
    let current = "forward";
    let pending = null;
    let pendingSince = 0;
    let frame = 0;

    const onResize = () => {
      centerX = window.innerWidth / 2;
      centerY = window.innerHeight / 2;
      radius = Math.min(window.innerWidth, window.innerHeight) * 0.12;
    };

    const tick = (time) => {
      const dx = x - centerX;
      const dy = y - centerY;
      let next = "forward";

      // Squared distance avoids a hypot call on every moving frame.
      if (dx * dx + dy * dy > radius * radius) {
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        next = DIRECTIONS[Math.round(((angle + 360) % 360) / 45) % 8];
      }

      if (next === current) {
        pending = null;
      } else if (next !== pending) {
        pending = next;
        pendingSince = time;
      } else if (time - pendingSince >= 70) {
        current = next;
        pending = null;
        ref.current.src = SPRITES[next];
      }

      // The loop only runs while a direction is waiting to settle.
      frame = pending ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (event) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      if (frame) cancelAnimationFrame(frame);
      preloaded.length = 0;
    };
  }, []);

  return (
    <img
      ref={ref}
      className="home-sprite"
      src={SPRITES.forward}
      alt=""
      aria-hidden="true"
      draggable="false"
      decoding="async"
    />
  );
}

export default function Home() {
  return (
    <main className="home">
      <Wordmark />
      <div className="home-activator" aria-hidden="true" />
      <div className="home-figure">
        <Sprite />
      </div>
      <nav className="home-links" aria-label="Page links">
        <svg viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="home-arrow-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" className="home-arrow-stop-a" />
              <stop offset="100%" className="home-arrow-stop-b" />
            </linearGradient>
            <filter
              id="home-arrow-roughen"
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.012 0.045"
                numOctaves="2"
                seed="9"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="2.4"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
          {LINKS.map((link, index) => {
            const angle =
              (Math.atan2(
                link.end[1] - link.c2[1],
                link.end[0] - link.c2[0]
              ) *
                180) /
              Math.PI;

            return (
              <Link
                key={link.label}
                to={link.to}
                className="home-link"
                style={{ "--i": index }}
              >
                <path
                  d={link.d}
                  pathLength="1"
                  className="home-link-line"
                />
                <g
                  transform={`translate(${link.end[0]} ${link.end[1]}) rotate(${angle})`}
                >
                  <path
                    d="M-17 -9 C-12 -7 -6 -4 1 0"
                    pathLength="1"
                    className="home-link-head-wing"
                  />
                  <path
                    d="M-16 10 C-10 7 -4 3 1 0"
                    pathLength="1"
                    className="home-link-head-wing home-link-head-wing--lower"
                  />
                </g>
                <foreignObject
                  x={link.labelAt[0] - 100}
                  y={link.labelAt[1] - 34}
                  width="200"
                  height="44"
                  className="home-link-label-box"
                >
                  <div className="home-link-label">
                    {[...link.label].map((letter, letterIndex) => (
                      <span
                        key={letterIndex}
                        className="home-link-letter"
                        style={{ "--j": letterIndex }}
                      >
                        {letter}
                      </span>
                    ))}
                  </div>
                </foreignObject>
              </Link>
            );
          })}
        </svg>
      </nav>
    </main>
  );
}

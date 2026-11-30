import { useCallback, useEffect, useRef, useState } from "react";
import { Glass } from "glisse";

const ITEMS = [
  { label: "React", icon: "/icons/react.svg" },
  { label: "Vite", icon: "/icons/vite.svg" },
  { label: "HTML", icon: "/icons/html.svg" },
  { label: "CSS", icon: "/icons/css.svg" },
  { label: "JavaScript", icon: "/icons/javascript.svg" },
  { label: "CSS animation", icon: "/icons/css-animation.svg" },
  { label: "Python", icon: "/icons/python.svg" },
  { label: "Java", icon: "/icons/java.svg" },
  { label: "Adobe Fresco", icon: "/icons/adobe-fresco.svg" },
  { label: "Ibis Paint", icon: "/icons/ibis-paint.svg" },
  { label: "Pixlr E", icon: "/icons/pixlr.svg" },
  { label: "Thumbnails", icon: "/icons/thumbnails.svg" },
  { label: "Nomad Sculpt", icon: "/icons/nomad-sculpt.png" },
  { label: "CapCut", icon: "/icons/capcut.svg" },
  { label: "VN Editor", icon: "/icons/vn-editor.svg" },
  { label: "Clipchamp", icon: "/icons/clipchamp.svg" },
  { label: "YouTube", icon: "/icons/youtube.svg" },
];

const COPIES = [0, 1];
const SPEED = 0.08;
const MAX_FLICK_SPEED = 3; // px per ms
const MOMENTUM_DECAY = 180; // ms; lower stops sooner

// Keep the offset in [-size, 0). Two identical sets make the loop seamless:
// at -size the second set is exactly where the first set was at 0.
function wrapOffset(value, size) {
  if (!size || !Number.isFinite(value)) return value;
  return (((value % size) + size) % size) - size;
}

export default function ConveyorBelt() {
  const trackRef = useRef(null);
  const periodRef = useRef(0);
  const offsetRef = useRef(0);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const lastMoveTimeRef = useRef(0);
  const velocityRef = useRef(0);
  const visibilityTimersRef = useRef(new Map());
  const [dragging, setDragging] = useState(false);
  const [visibleCards, setVisibleCards] = useState(() => new Set());

  const paint = useCallback(() => {
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
    }
  }, []);

  const measure = useCallback(() => {
    const set = trackRef.current?.querySelector(".conveyor-set");
    const width = set?.getBoundingClientRect().width ?? 0;
    if (!width) return;

    const previous = periodRef.current;
    periodRef.current = width;

    if (!previous) {
      offsetRef.current = -width;
    } else {
      // Preserve the visible position if fonts or viewport change the width.
      offsetRef.current = wrapOffset(
        offsetRef.current * (width / previous),
        width,
      );
    }
    paint();
  }, [paint]);

  useEffect(() => {
    let cancelled = false;

    measure();

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (!cancelled) measure();
          })
        : null;
    const set = trackRef.current?.querySelector(".conveyor-set");
    if (observer && set) observer.observe(set);

    document.fonts?.ready?.then(() => {
      if (!cancelled) measure();
    });

    window.addEventListener("resize", measure);
    return () => {
      cancelled = true;
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  // Only cards that overlap the viewport are lenses. Glisse then filters the
  // real page background for them, without stressing the SVG filter with every
  // card in the loop at once.
  useEffect(() => {
    const slots = trackRef.current?.querySelectorAll(".conveyor-slot");
    if (!slots?.length || typeof IntersectionObserver === "undefined") return;

    const timers = visibilityTimersRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const key = entry.target.dataset.cardKey;
          if (!key) continue;

          const timer = timers.get(key);
          if (timer) {
            window.clearTimeout(timer);
            timers.delete(key);
          }

          if (entry.isIntersecting) {
            setVisibleCards((previous) => new Set(previous).add(key));
          } else {
            // Keep a just-exited card as a lens briefly so fast drags don't
            // flash flat cards, then release it to keep the filter cheap.
            timers.set(
              key,
              window.setTimeout(() => {
                timers.delete(key);
                setVisibleCards((previous) => {
                  const next = new Set(previous);
                  next.delete(key);
                  return next;
                });
              }, 600),
            );
          }
        }
      },
      { root: null, threshold: 0 },
    );

    slots.forEach((slot) => observer.observe(slot));
    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  useEffect(() => {
    let frame;
    let previous = performance.now();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const tick = (now) => {
      const elapsed = Math.min(now - previous, 64);
      previous = now;

      const width = periodRef.current;
      if (!width || document.hidden || reducedMotion.matches) {
        velocityRef.current = 0;
      } else if (!draggingRef.current) {
        const velocity = velocityRef.current;
        let step = SPEED * elapsed;

        if (Math.abs(velocity) > 0.004) {
          step += velocity * elapsed;
          velocityRef.current = velocity * Math.exp(-elapsed / MOMENTUM_DECAY);
          if (Math.abs(velocityRef.current) < 0.004) velocityRef.current = 0;
        }

        offsetRef.current = wrapOffset(offsetRef.current + step, width);
        paint();
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paint]);

  const handlePointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    draggingRef.current = true;
    lastXRef.current = event.clientX;
    lastMoveTimeRef.current = performance.now();
    velocityRef.current = 0;
    setDragging(true);
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // Some embedded browsers disallow pointer capture.
    }
    event.preventDefault();
  };

  const handlePointerMove = (event) => {
    if (!draggingRef.current) return;
    const width = periodRef.current;
    if (!width) return;

    const now = performance.now();
    const elapsed = Math.max(now - lastMoveTimeRef.current, 1);
    const delta = event.clientX - lastXRef.current;
    lastXRef.current = event.clientX;
    lastMoveTimeRef.current = now;
    offsetRef.current = wrapOffset(offsetRef.current + delta, width);

    const instant = Math.max(
      -MAX_FLICK_SPEED,
      Math.min(MAX_FLICK_SPEED, delta / elapsed),
    );
    velocityRef.current = velocityRef.current * 0.55 + instant * 0.45;
    paint();
    event.preventDefault();
  };

  const handlePointerEnd = (event) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    // Holding still before release should not fling the belt.
    if (performance.now() - lastMoveTimeRef.current > 90) {
      velocityRef.current = 0;
    }
    try {
      if (
        event.pointerId != null &&
        event.currentTarget.hasPointerCapture?.(event.pointerId)
      ) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore capture failures from synthetic events.
    }
  };

  const handleKeyDown = (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? -1 : 1;
    const width = periodRef.current;
    if (!width) return;
    velocityRef.current = 0;
    offsetRef.current = wrapOffset(offsetRef.current + direction * 90, width);
    paint();
  };

  return (
    <div
      className={`conveyor${dragging ? " is-dragging" : ""}`}
      role="region"
      aria-label="Things I mess with. Drag sideways or use arrow keys to scroll."
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      onKeyDown={handleKeyDown}
      onDragStart={(event) => event.preventDefault()}
    >
      <div className="conveyor-track" ref={trackRef} aria-hidden="true">
        {COPIES.map((copy) => (
          <div className="conveyor-set" key={copy}>
            {ITEMS.map((item) => {
              const key = `${copy}-${item.label}`;
              const content = (
                <>
                  <span className="conveyor-icon">
                    <img src={item.icon} alt="" draggable="false" />
                  </span>
                  <span className="conveyor-label">{item.label}</span>
                </>
              );

              return (
                <div className="conveyor-slot" data-card-key={key} key={key}>
                  {visibleCards.has(key) ? (
                    <Glass className="conveyor-item">{content}</Glass>
                  ) : (
                    <div className="conveyor-item">{content}</div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <ul className="conveyor-a11y">
        {ITEMS.map((item) => (
          <li key={item.label}>{item.label}</li>
        ))}
      </ul>
    </div>
  );
}

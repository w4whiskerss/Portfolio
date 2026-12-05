import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HeadModel from "../HeadModel.jsx";
import { HOME_SCROLL } from "../homeScrollConfig.js";

gsap.registerPlugin(ScrollTrigger);

function Wordmark() {
  const ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
      <span className="home-wordmark-text">W4WHISKERS</span>
    </div>
  );
}

function storyTarget(layout) {
  return {
    modelX: layout.model.x,
    modelY: layout.model.y,
    modelScale: layout.model.scale,
    turn: layout.model.turn,
    tilt: layout.model.tilt,
    lift: layout.model.lift,
    camX: layout.camera.x,
    camY: layout.camera.y,
    camZ: layout.camera.z,
    fov: layout.camera.fov,
    keyLight: layout.light.key,
    fillLight: layout.light.fill,
    hemiLight: layout.light.hemi,
    warm: layout.light.warm,
    pointer: 0,
    ...layout.pose,
  };
}

export default function Home() {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const motion = useRef({ ...HOME_SCROLL.initial });
  const stageRef = useRef(null);
  const figureRef = useRef(null);
  const wordmarkRef = useRef(null);
  const cardRef = useRef(null);
  const projectsRef = useRef(null);
  const projectsInnerRef = useRef(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event) => setReduced(event.matches);
    query.addEventListener?.("change", onChange);
    return () => query.removeEventListener?.("change", onChange);
  }, []);

  useLayoutEffect(() => {
    if (reduced) {
      // Keep the one card readable without any pinning or scrubbing.
      if (figureRef.current) figureRef.current.style.transform = "";
      Object.assign(motion.current, HOME_SCROLL.initial);
      return undefined;
    }

    const paintFigure = () => {
      const state = motion.current;
      const figure = figureRef.current;
      if (!figure) return;
      const x = (state.modelX ?? 0) * 100;
      const y = (state.modelY ?? 0) * 100;
      figure.style.transform = `translate3d(${x}vw, ${y}vh, 0) scale(${
        state.modelScale ?? 1
      })`;
      state.__dirty = true;
    };

    const mm = gsap.matchMedia();
    mm.add(
      {
        isDesktop: "(min-width: 761px)",
        isMobile: "(max-width: 760px)",
      },
      (context) => {
        const isMobile = context.conditions.isMobile;
        const { timing, pin } = HOME_SCROLL;
        const story = HOME_SCROLL.story;
        const projects = HOME_SCROLL.projects;
        const layout = isMobile ? story.mobile : story.desktop;
        const projectLayout = isMobile ? projects.mobile : projects.desktop;
        const card = cardRef.current;
        const reveals = card
          ? Array.from(card.querySelectorAll(".chapter-reveal"))
          : [];
        const projectsPanel = projectsRef.current;
        const projectsInner = projectsInnerRef.current;
        const leaves = projectsPanel
          ? Array.from(projectsPanel.querySelectorAll(".home-book-leaf"))
          : [];
        const indexRows = projectsPanel
          ? Array.from(projectsPanel.querySelectorAll(".home-book-index li"))
          : [];
        const pageNumber = projectsPanel?.querySelector(".home-book-page-number");
        const background = document.querySelector(".site-background");

        Object.assign(motion.current, HOME_SCROLL.initial);
        paintFigure();
        gsap.set(wordmarkRef.current, { autoAlpha: 1, y: 0 });
        gsap.set(card, { autoAlpha: 0 });
        gsap.set(reveals, { y: 44, opacity: 0 });
        gsap.set(projectsPanel, { autoAlpha: 0 });
        gsap.set(projectsInner, { y: 36, opacity: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stageRef.current,
            start: "top top",
            end: () => `+=${pin.vh}%`,
            pin: true,
            scrub: pin.scrub,
            anticipatePin: pin.anticipatePin,
            invalidateOnRefresh: true,
            onRefresh: paintFigure,
          },
        });

        tl.to(
          wordmarkRef.current,
          {
            autoAlpha: 0,
            y: -44,
            duration: timing.wordmarkDuration,
            ease: "power2.in",
          },
          timing.wordmarkAt
        );

        tl.to(
          motion.current,
          {
            ...storyTarget(layout),
            duration: timing.modelDuration,
            ease: "power2.inOut",
            onUpdate: paintFigure,
          },
          timing.modelAt
        );

        tl.fromTo(
          card,
          { autoAlpha: 0 },
          {
            autoAlpha: 1,
            duration: timing.cardDuration,
            ease: "power2.out",
          },
          timing.cardAt
        );

        tl.fromTo(
          reveals,
          { y: 44, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: timing.revealDuration,
            stagger: timing.revealStagger,
            ease: "power2.out",
          },
          timing.revealAt
        );

        // Scene two: the about card steps out, the model crosses to the
        // left, and the project book takes over the right side.
        tl.to(
          card,
          {
            autoAlpha: 0,
            duration: timing.aboutOutDuration,
            ease: "power2.in",
          },
          timing.aboutOutAt
        );

        tl.to(
          motion.current,
          {
            ...storyTarget(projectLayout),
            duration: timing.modelLeftDuration,
            ease: "power2.inOut",
            onUpdate: paintFigure,
          },
          timing.modelLeftAt
        );

        tl.to(
          projectsPanel,
          {
            autoAlpha: 1,
            duration: timing.projectsInDuration,
            ease: "power2.out",
          },
          timing.projectsInAt
        );

        tl.to(
          projectsInner,
          {
            y: 0,
            opacity: 1,
            duration: timing.projectsInDuration,
            ease: "power2.out",
          },
          timing.projectsInAt
        );

        // Each page leaf is a real 3D plane hinged on the book spine. Scrubbing
        // the story rotates one leaf at a time; the next page sits underneath.
        const pageTurn = { value: 0 };
        const pageTotal = Math.max(1, leaves.length);

        const paintBook = (value) => {
          const clamped = Math.max(0, Math.min(pageTotal - 1, value));
          const active = Math.max(
            0,
            Math.min(pageTotal - 1, Math.round(clamped))
          );

          leaves.forEach((leaf, index) => {
            const raw = Math.max(0, Math.min(1, clamped - index));
            const eased = raw * raw * (3 - 2 * raw);
            leaf.style.transform = `rotateY(${(-180 * eased).toFixed(3)}deg)`;
            leaf.style.visibility = eased > 0.5 ? "hidden" : "visible";
            leaf.style.setProperty(
              "--leaf-shade",
              (Math.sin(Math.PI * raw) * 0.42).toFixed(3)
            );
            leaf.toggleAttribute("inert", index !== active);
            leaf.classList.toggle("is-current", index === active);
          });

          indexRows.forEach((row, index) => {
            const current = index === active;
            row.classList.toggle("is-active", current);
            if (current) {
              row.setAttribute("aria-current", "true");
            } else {
              row.removeAttribute("aria-current");
            }
          });

          if (pageNumber) {
            pageNumber.textContent = String(active + 1).padStart(2, "0");
          }
        };

        paintBook(0);

        if (pageTotal > 1) {
          tl.to(
            pageTurn,
            {
              value: pageTotal - 1,
              duration: timing.pageTurnDuration,
              ease: "none",
              onUpdate: () => paintBook(pageTurn.value),
            },
            timing.pageTurnAt
          );
        }

        if (background) {
          tl.to(
            background,
            {
              backgroundPositionY: () =>
                `${-(window.innerHeight * projects.backgroundShiftVh)}px`,
              duration: timing.backgroundDuration,
              ease: "none",
            },
            timing.backgroundAt
          );
        }

        if (import.meta.env.DEV)
          window.__home = { timeline: tl, motion, gsap };

        return () => {
          tl.scrollTrigger?.kill();
          tl.kill();
          if (import.meta.env.DEV && window.__home?.timeline === tl) {
            delete window.__home;
          }
          gsap.set(card, { clearProps: "all" });
          gsap.set(reveals, { clearProps: "all" });
          gsap.set(wordmarkRef.current, { clearProps: "all" });
          gsap.set(projectsPanel, { clearProps: "all" });
          gsap.set(projectsInner, { clearProps: "all" });
          leaves.forEach((leaf) => {
            leaf.style.transform = "";
            leaf.style.visibility = "";
            leaf.style.removeProperty("--leaf-shade");
            leaf.removeAttribute("inert");
            leaf.classList.remove("is-current");
          });
          indexRows.forEach((row) => {
            row.classList.remove("is-active");
            row.removeAttribute("aria-current");
          });
          if (background) background.style.backgroundPositionY = "";
        };
      }
    );

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh).catch(() => {});
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  }, [reduced]);

  const story = HOME_SCROLL.story;
  const projects = HOME_SCROLL.projects;

  return (
    <main className={`home${reduced ? " home--reduced" : " home--interactive"}`}>
      <div className="home-stage" ref={stageRef}>
        <div className="home-wordmark-layer" ref={wordmarkRef}>
          <Wordmark />
        </div>

        <div className="home-figure">
          <div className="home-figure-motion" ref={figureRef}>
            <HeadModel motion={motion} />
          </div>
        </div>

        <div className="home-chapters">
          <article id={`home-${story.id}`} className="home-chapter" ref={cardRef}>
            <div className="home-chapter-panel">
              <p className="home-chapter-kicker chapter-reveal">{story.kicker}</p>
              <h2 className="home-chapter-title chapter-reveal">
                {story.title}
              </h2>
              <p className="home-chapter-copy chapter-reveal">{story.copy}</p>
              <ul className="home-chapter-facts chapter-reveal">
                {story.facts.map((fact) => (
                  <li className="home-chapter-fact" key={fact.label}>
                    <span className="home-chapter-fact-value">
                      {fact.value}
                    </span>
                    <span className="home-chapter-fact-label">
                      {fact.label}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="home-chapter-stack chapter-reveal">
                <span className="home-chapter-stack-label">Stack</span>
                <ul className="home-chapter-stack-icons">
                  {story.stack.map((item) => (
                    <li className="home-chapter-stack-icon" key={item.name}>
                      <img src={item.icon} alt={item.name} draggable="false" />
                    </li>
                  ))}
                </ul>
              </div>
              <div className="home-chapter-actions chapter-reveal">
                <div className="home-contact-links">
                  <a href="mailto:w4whiskerss@gmail.com">Email me</a>
                  <Link to="/projects">Projects</Link>
                  <Link to="/about">Full about page</Link>
                </div>
              </div>
            </div>
          </article>

          <section
            id={`home-${projects.id}`}
            className="home-projects"
            ref={projectsRef}
            aria-labelledby="home-projects-title"
          >
            <div className="home-projects-inner" ref={projectsInnerRef}>
              <div className="home-book">
                <div className="home-book-page home-book-page--left">
                  <header className="home-book-head">
                    <p className="home-book-kicker">{projects.kicker}</p>
                    <h2
                      id="home-projects-title"
                      className="about-title home-book-title"
                    >
                      {projects.title}
                    </h2>
                    <p className="home-book-copy">{projects.copy}</p>
                  </header>

                  <ol className="home-book-index">
                    {projects.items.map((project, index) => (
                      <li
                        key={project.title}
                        className={index === 0 ? "is-active" : undefined}
                        aria-current={index === 0 ? "true" : undefined}
                      >
                        <span className="home-book-index-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="home-book-index-name">
                          {project.title}
                        </span>
                      </li>
                    ))}
                  </ol>

                  <footer className="home-book-foot">
                    <span className="home-book-page-count">
                      <span className="home-book-page-number">01</span>
                      <span aria-hidden="true">
                        {" / "}
                        {String(projects.items.length).padStart(2, "0")}
                      </span>
                    </span>
                    <span className="home-book-hint">{projects.hint}</span>
                    <Link to="/projects">
                      All projects <span aria-hidden="true">→</span>
                    </Link>
                  </footer>
                </div>

                <div className="home-book-stack">
                  {projects.items.map((project, index) => (
                    <article
                      className={`home-book-leaf project-name--themed project-name--${project.slug}`}
                      key={project.title}
                      style={{
                        "--project-accent": project.accent,
                        zIndex: projects.items.length - index,
                      }}
                    >
                      <div className="home-book-leaf-top">
                        <span className="home-book-leaf-category">
                          {project.category}
                        </span>
                        <span className="home-book-leaf-year">
                          {project.year}
                        </span>
                      </div>
                      <span className="home-book-leaf-number" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="home-book-leaf-title">{project.title}</h3>
                      <p className="home-book-leaf-desc">
                        {project.description}
                      </p>
                      <div className="home-book-leaf-foot">
                        <ul className="home-book-leaf-stack">
                          {project.stack.map((tool) => (
                            <li key={tool}>{tool}</li>
                          ))}
                        </ul>
                        <a
                          className="home-book-leaf-link"
                          href={project.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View <span aria-hidden="true">↗</span>
                        </a>
                      </div>
                    </article>
                  ))}
                  <span className="home-book-spine" aria-hidden="true" />
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

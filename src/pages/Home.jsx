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
  const projectsWindowRef = useRef(null);
  const projectsTrackRef = useRef(null);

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
        const projectsWindow = projectsWindowRef.current;
        const projectsTrack = projectsTrackRef.current;
        const background = document.querySelector(".site-background");

        Object.assign(motion.current, HOME_SCROLL.initial);
        paintFigure();
        gsap.set(wordmarkRef.current, { autoAlpha: 1, y: 0 });
        gsap.set(card, { autoAlpha: 0 });
        gsap.set(reveals, { y: 44, opacity: 0 });
        gsap.set(projectsPanel, { autoAlpha: 0 });
        gsap.set(projectsInner, { y: 36, opacity: 0 });
        gsap.set(projectsTrack, { y: 0 });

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
        // left, and the project reel takes over the right side.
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

        const projectsScroll = { value: 0 };

        tl.to(
          projectsScroll,
          {
            value: 1,
            duration: timing.projectsScrollDuration,
            ease: "none",
            onUpdate: () => {
              if (!projectsTrack || !projectsWindow) return;
              const distance = Math.max(
                0,
                projectsTrack.scrollHeight - projectsWindow.clientHeight
              );
              gsap.set(projectsTrack, {
                y: -distance * projectsScroll.value,
              });
            },
          },
          timing.projectsScrollAt
        );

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
          gsap.set(projectsTrack, { clearProps: "all" });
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
              <div className="home-projects-panel">
                <header className="home-projects-head">
                  <p className="home-projects-kicker">{projects.kicker}</p>
                  <div className="home-projects-title-row">
                    <h2 id="home-projects-title" className="home-projects-title">
                      {projects.title}
                    </h2>
                    <span className="home-projects-hint" aria-hidden="true">
                      scroll ↓
                    </span>
                  </div>
                  <p className="home-projects-copy">{projects.copy}</p>
                </header>

                <div className="home-projects-window" ref={projectsWindowRef}>
                  <ul className="home-projects-track" ref={projectsTrackRef}>
                    {projects.items.map((project) => (
                      <li
                        className="home-project"
                        key={project.title}
                        style={{ "--project-accent": project.accent }}
                      >
                        <div className="home-project-top">
                          <span className="home-project-category">
                            {project.category}
                          </span>
                          <span className="home-project-year">
                            {project.year}
                          </span>
                        </div>
                        <h3 className="home-project-title">{project.title}</h3>
                        <p className="home-project-desc">
                          {project.description}
                        </p>
                        <div className="home-project-foot">
                          <ul className="home-project-stack">
                            {project.stack.map((tool) => (
                              <li key={tool}>{tool}</li>
                            ))}
                          </ul>
                          <a
                            className="home-project-link"
                            href={project.href}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View <span aria-hidden="true">↗</span>
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <footer className="home-projects-foot">
                  <Link to="/projects">
                    All projects <span aria-hidden="true">→</span>
                  </Link>
                </footer>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

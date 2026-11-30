import { useCallback, useEffect, useRef, useState } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { Glass, Menu, TabBar } from "glisse";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Projects from "./pages/Projects.jsx";
import Channel from "./pages/Channel.jsx";
import Art from "./pages/Art.jsx";
import Jukebox from "./Jukebox.jsx";
import YouTubeInfo, { YOUTUBE } from "./YouTubeInfo.jsx";

const items = [
  { value: "home", label: "Home", href: "/home" },
  { value: "about", label: "About", href: "/about" },
  { value: "projects", label: "Projects", href: "/projects" },
  { value: "channel", label: "Channel", href: "/channel" },
  { value: "art", label: "Art", href: "/art" },
];

const THEME_STORAGE_KEY = "w4whiskers-theme";

function getStoredTheme() {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "dark"
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

const LOADER_ASSETS = [
  "/sprites/forward.webp",
  "/sprites/right.webp",
  "/sprites/downright.webp",
  "/sprites/down.webp",
  "/sprites/downleft.webp",
  "/sprites/left.webp",
  "/sprites/leftup.webp",
  "/sprites/up.webp",
  "/sprites/upright.webp",
  "/backgrounds/overworld.jpg",
  "/backgrounds/nether-night.jpg",
  "/logo.png",
  "/jukebox.png",
  "/youtube-avatar.jpg",
  "/art/sunshine.webp",
];

function preloadAsset(src) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = resolve;
    image.onerror = resolve;
    image.src = src;
  });
}

function LoadingScreen({ progress, leaving }) {
  return (
    <div
      className={`loading-screen${leaving ? " is-done" : ""}`}
      role="status"
      aria-label="Loading portfolio"
    >
      <div className="loading-inner">
        <img className="loading-logo" src="/logo.png" alt="" />
        <span className="loading-title">W4WHISKERS</span>
        <span className="loading-bar">
          <span style={{ width: `${progress}%` }} />
        </span>
        <span className="loading-percent">{progress}%</span>
      </div>
    </div>
  );
}

function NavLink({ href, ...props }) {
  return <Link to={href} {...props} />;
}

function MenuIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function ThemeIcon({ dark }) {
  return dark ? (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" />
    </svg>
  ) : (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
    </svg>
  );
}

function GmailIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="menu-gmail-gradient" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#34a853" />
          <stop offset="35%" stopColor="#fbbc04" />
          <stop offset="65%" stopColor="#ea4335" />
          <stop offset="100%" stopColor="#4285f4" />
        </linearGradient>
      </defs>
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="url(#menu-gmail-gradient)" />
      <path d="M3.5 7 12 13.5 20.5 7" stroke="url(#menu-gmail-gradient)" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="menu-youtube-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff0033" />
          <stop offset="100%" stopColor="#ff8a00" />
        </linearGradient>
      </defs>
      <path
        fill="url(#menu-youtube-gradient)"
        d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8M10 15.5v-7l6 3.5z"
      />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="menu-instagram-gradient" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#833ab4" />
          <stop offset="50%" stopColor="#fd1d1d" />
          <stop offset="100%" stopColor="#fcb045" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="url(#menu-instagram-gradient)" />
      <circle cx="12" cy="12" r="4" stroke="url(#menu-instagram-gradient)" />
      <circle cx="17.5" cy="6.5" r="1" fill="url(#menu-instagram-gradient)" stroke="none" />
    </svg>
  );
}

function Navigation({ dark, onToggleTheme }) {
  const { pathname } = useLocation();
  const value = pathname.slice(1) || "home";
  const [ytOpen, setYtOpen] = useState(false);
  const [ytPhase, setYtPhase] = useState("closed");
  const brandRef = useRef(null);
  const ytTimer = useRef(0);
  const copyTimer = useRef(0);
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    const email = "w4whiskerss@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const field = document.createElement("textarea");
      field.value = email;
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    setCopied(true);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  const openExternal = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleYtExited = useCallback(() => {
    window.clearTimeout(ytTimer.current);
    setYtOpen(false);
    setYtPhase("closed");
  }, []);

  const openYt = () => {
    window.clearTimeout(ytTimer.current);
    setYtOpen(true);
    setYtPhase("open");
  };

  const closeYt = () => {
    if (!ytOpen || ytPhase === "leaving") return;
    window.clearTimeout(ytTimer.current);
    setYtPhase("leaving");
    // Fallback in case the exit animation is interrupted.
    ytTimer.current = window.setTimeout(handleYtExited, 300);
  };
  const menuItems = [
    {
      label: (
        <span className="menu-toggle menu-theme">
          <span>{dark ? "Dark mode" : "Light mode"}</span>
          <span className={`toggle-track${dark ? " is-on" : ""}`} aria-hidden="true">
            <span className="toggle-thumb" />
          </span>
        </span>
      ),
      icon: <ThemeIcon dark={dark} />,
    },
    "separator",
    {
      label: <span className="menu-gradient menu-gradient--google">Copy email</span>,
      icon: <GmailIcon />,
      onSelect: copyEmail,
    },
    {
      label: <span className="menu-gradient menu-gradient--youtube">View YouTube</span>,
      icon: <YouTubeIcon />,
      onSelect: () => openExternal(YOUTUBE.url),
    },
    {
      label: <span className="menu-gradient menu-gradient--instagram">View Instagram</span>,
      icon: <InstagramIcon />,
      onSelect: () => openExternal("https://www.instagram.com/w4whiskers/"),
    },
  ];

  // Glisse closes its menu on every item click. Toggle the theme in the capture
  // phase instead so switching themes doesn't dismiss the menu.
  useEffect(() => {
    const onCaptureClick = (event) => {
      const item = event.target.closest?.(".lg-menu-item");
      if (!item || !item.closest(".app-menu") || !item.querySelector(".menu-theme")) {
        return;
      }
      event.stopPropagation();
      onToggleTheme();
    };
    document.addEventListener("click", onCaptureClick, true);
    return () => document.removeEventListener("click", onCaptureClick, true);
  }, [onToggleTheme]);

  useEffect(() => {
    if (!ytOpen) return undefined;
    const onDown = (event) => {
      if (brandRef.current && !brandRef.current.contains(event.target)) {
        closeYt();
      }
    };
    const onKey = (event) => {
      if (event.key === "Escape") closeYt();
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [ytOpen]);

  return (
    <div className="topbar">
      <div className="brand-wrap" ref={brandRef}>
        <button
          type="button"
          className={`brand-button${ytOpen && ytPhase === "open" ? " is-morphed" : ""}`}
          aria-label="YouTube channel info"
          aria-expanded={ytOpen}
          onClick={() => (ytOpen ? closeYt() : openYt())}
        >
          <img src="/logo.png" alt="" />
        </button>
        {ytOpen && (
          <YouTubeInfo
            phase={ytPhase}
            onExited={handleYtExited}
            onClose={closeYt}
          />
        )}
      </div>

      <Glass className="navbar">
        <TabBar
          aria-label="Main navigation"
          items={items}
          value={value}
          link={NavLink}
          style={{ "--lg-lens-grow-y": "20px" }}
        />
      </Glass>

      <Menu
        className="app-menu"
        aria-label="Menu"
        align="start"
        icon={<MenuIcon />}
        items={menuItems}
      />

      {copied && (
        <span className="copy-toast" role="status">
          Email copied
        </span>
      )}
    </div>
  );
}

function SiteBackground() {
  const { pathname } = useLocation();
  const scrollsWithPage = pathname.startsWith("/projects");

  return (
    <div
      className={`site-background${scrollsWithPage ? " site-background--scroll" : ""}`}
      data-glisse-backdrop
      aria-hidden="true"
    />
  );
}

export default function App() {
  const [dark, setDark] = useState(() => getStoredTheme() === "dark");
  const [loading, setLoading] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const [progress, setProgress] = useState(0);

  const toggleTheme = useCallback(() => setDark((value) => !value), []);

  useEffect(() => {
    const theme = dark ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage can be blocked in private browsing; the theme still works.
    }
  }, [dark]);

  useEffect(() => {
    let cancelled = false;
    let hideTimer = 0;
    let minimumTimer = 0;
    let finished = 0;

    const tasks = LOADER_ASSETS.map(preloadAsset);
    const fonts = document.fonts?.ready;
    if (fonts) tasks.push(fonts);
    const total = tasks.length || 1;

    const advance = () => {
      finished += 1;
      if (!cancelled) setProgress(Math.round((finished / total) * 100));
    };
    tasks.forEach((task) => task.then(advance, advance));

    // Keep the loader up briefly so the entrance animations start together.
    const minimum = new Promise((resolve) => {
      minimumTimer = window.setTimeout(resolve, 650);
    });

    Promise.all([Promise.all(tasks), minimum]).then(() => {
      if (cancelled) return;
      setProgress(100);
      document.documentElement.classList.add("app-ready");
      setLeaving(true);
      hideTimer = window.setTimeout(() => setLoading(false), 620);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(hideTimer);
      window.clearTimeout(minimumTimer);
      document.documentElement.classList.remove("app-ready");
    };
  }, []);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <SiteBackground />
        <Navigation dark={dark} onToggleTheme={toggleTheme} />
        <Jukebox />
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/channel" element={<Channel />} />
          <Route path="/art" element={<Art />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
        {loading && <LoadingScreen progress={progress} leaving={leaving} />}
      </div>
    </BrowserRouter>
  );
}

import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════
   DESIGN TOKENS
   Editorial Luxury × Warm Healthcare
   ═══════════════════════════════════════════ */
const T = {
  cream:      "#F6F1EB",
  parchment:  "#EDE6DC",
  warm:       "#DDD4C6",
  sand:       "#C4B8A5",
  espresso:   "#2C2418",
  walnut:     "#3D3226",
  mocha:      "#5C4F3D",
  muted:      "#8C8173",
  terracotta: "#B86F50",
  sage:       "#6B7F6B",
  bone:       "#FAF7F2",
  white:      "#FFFFFF",
};

const FONT = {
  serif: "'Instrument Serif', Georgia, serif",
  sans: "'Manrope', system-ui, sans-serif",
};

/* ═══════════════════════════════════════════
   HOOKS
   ═══════════════════════════════════════════ */
function useInView(threshold = 0.12) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.unobserve(el); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

function useMouse() {
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 });
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const handler = (e) => {
      setPos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    };
    window.addEventListener("mousemove", handler, { passive: true });
    return () => window.removeEventListener("mousemove", handler);
  }, []);
  return pos;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function useCountUp(end, duration = 2200, trigger = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!trigger) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      setVal(Math.floor(end * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [trigger, end, duration]);
  return val;
}

/* ═══════════════════════════════════════════
   REVEAL — spring-feel scroll animations
   ═══════════════════════════════════════════ */
function Reveal({ children, delay = 0, y = 50, x = 0, className = "", style = {} }) {
  const [ref, vis] = useInView();
  const reducedMotion = useReducedMotion();
  return (
    <div ref={ref} className={className} style={{
      opacity: vis ? 1 : 0,
      transform: vis || reducedMotion ? "translate3d(0,0,0)" : `translate3d(${x}px,${y}px,0)`,
      transition: reducedMotion
        ? "opacity 0.2s ease"
        : `opacity 0.9s cubic-bezier(0.22,1,0.36,1) ${delay}s, transform 0.9s cubic-bezier(0.22,1,0.36,1) ${delay}s`,
      willChange: "opacity, transform",
      ...style,
    }}>
      {children}
    </div>
  );
}

/* Staggered word reveal for headlines */
function WordReveal({ text, tag = "h2", delay = 0, style = {} }) {
  const [ref, vis] = useInView();
  const reducedMotion = useReducedMotion();
  const words = text.split(" ");
  const Tag = tag;
  return (
    <Tag ref={ref} style={{ ...style, overflow: "hidden" }}>
      {words.map((word, i) => (
        <span key={i} style={{
          display: "inline-block", overflow: "hidden", marginRight: "0.28em",
        }}>
          <span style={{
            display: "inline-block",
            opacity: vis ? 1 : 0,
            transform: vis || reducedMotion ? "translateY(0)" : "translateY(110%)",
            transition: reducedMotion
              ? "opacity 0.2s ease"
              : `opacity 0.7s cubic-bezier(0.22,1,0.36,1) ${delay + i * 0.06}s, transform 0.7s cubic-bezier(0.22,1,0.36,1) ${delay + i * 0.06}s`,
          }}>
            {word}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/* ═══════════════════════════════════════════
   NOISE TEXTURE OVERLAY
   ═══════════════════════════════════════════ */
function Grain() {
  return (
    <div style={{
      position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9000, opacity: 0.28, mixBlendMode: "multiply",
      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E")`,
    }} />
  );
}

/* ═══════════════════════════════════════════
   NAVBAR
   ═══════════════════════════════════════════ */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  const go = (id) => {
    setMenuOpen(false);
    document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const links = [
    ["Services", "#services"],
    ["About", "#about"],
    ["Transformations", "#transformations"],
    ["Team", "#team"],
    ["Contact", "#contact"],
  ];

  return (
    <>
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 900,
        height: scrolled ? 64 : 80,
        background: scrolled ? `${T.bone}F0` : "transparent",
        backdropFilter: scrolled ? "blur(16px)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(16px)" : "none",
        borderBottom: scrolled ? `1px solid ${T.warm}60` : "none",
        transition: "all 0.5s cubic-bezier(0.22,1,0.36,1)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 clamp(24px, 5vw, 64px)",
      }}>
        <a href="#" onClick={(e) => { e.preventDefault(); go("#hero"); }}
          style={{
            fontFamily: FONT.serif, fontWeight: 400, fontSize: "1.6rem",
            color: T.espresso, textDecoration: "none", fontStyle: "italic",
            letterSpacing: "-0.03em",
          }}>
          Klaas
        </a>

        <div style={{ display: "flex", alignItems: "center", gap: 40 }} className="nav-d">
          {links.map(([label, id]) => (
            <a key={label} href={id} onClick={(e) => { e.preventDefault(); go(id); }}
              style={{
                fontFamily: FONT.sans, fontSize: "0.78rem", fontWeight: 500,
                letterSpacing: "0.06em", textTransform: "uppercase", color: T.mocha,
                textDecoration: "none", transition: "color 0.25s",
              }}
              onMouseEnter={(e) => e.target.style.color = T.espresso}
              onMouseLeave={(e) => e.target.style.color = T.mocha}
            >{label}</a>
          ))}
          <a href="#contact" onClick={(e) => { e.preventDefault(); go("#contact"); }}
            style={{
              fontFamily: FONT.sans, fontSize: "0.76rem", fontWeight: 600,
              letterSpacing: "0.08em", textTransform: "uppercase",
              color: T.bone, background: T.espresso, padding: "11px 28px",
              textDecoration: "none", transition: "all 0.3s cubic-bezier(0.22,1,0.36,1)",
            }}
            onMouseEnter={(e) => { e.target.style.background = T.terracotta; e.target.style.transform = "translateY(-1px)"; }}
            onMouseLeave={(e) => { e.target.style.background = T.espresso; e.target.style.transform = "none"; }}
          >Book Visit</a>
        </div>

        <button className="nav-h" onClick={() => setMenuOpen(true)} style={{
          display: "none", background: "none", border: "none", cursor: "pointer",
          flexDirection: "column", gap: 6, padding: 4,
        }}>
          <span style={{ width: 28, height: 1.5, background: T.espresso, display: "block" }} />
          <span style={{ width: 20, height: 1.5, background: T.espresso, display: "block", alignSelf: "flex-end" }} />
        </button>
      </nav>

      {menuOpen && (
        <div className="mobile-menu" style={{
          position: "fixed", inset: 0, zIndex: 950, background: T.cream,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36,
          animation: "fadeIn 0.35s ease",
        }}>
          <button onClick={() => setMenuOpen(false)} style={{
            position: "absolute", top: 24, right: 28, background: "none",
            border: "none", fontSize: "1.3rem", color: T.espresso, cursor: "pointer",
            fontFamily: FONT.sans, fontWeight: 300,
          }}>✕</button>
          {links.map(([label, id]) => (
            <a key={label} href={id} onClick={(e) => { e.preventDefault(); go(id); }}
              style={{
                fontFamily: FONT.serif, fontSize: "2rem", color: T.espresso,
                textDecoration: "none", fontStyle: "italic", animation: "menuRise 0.55s cubic-bezier(0.22,1,0.36,1)",
              }}>{label}</a>
          ))}
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes menuRise { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:none} }
        @media(max-width:900px) { .nav-d{display:none!important} .nav-h{display:flex!important} }
      `}</style>
    </>
  );
}

/* ═══════════════════════════════════════════
   HERO — editorial, layered, alive
   ═══════════════════════════════════════════ */
function Hero() {
  const mouse = useMouse();
  const reducedMotion = useReducedMotion();
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { const t = setTimeout(() => setLoaded(true), 100); return () => clearTimeout(t); }, []);

  const px = (mouse.x - 0.5) * 20;
  const py = (mouse.y - 0.5) * 12;

  return (
    <section id="hero" style={{
      minHeight: "100svh", position: "relative", overflow: "hidden",
      background: T.cream, display: "flex", alignItems: "flex-end",
      paddingBottom: "clamp(48px, 8vh, 96px)",
    }}>
      <div className="hero-orb" style={{
        position: "absolute",
        width: "clamp(260px, 45vw, 620px)",
        aspectRatio: "1/1",
        borderRadius: "50%",
        top: "-22%",
        right: "-10%",
        background: `radial-gradient(circle at 30% 30%, ${T.terracotta}30, ${T.cream}00 70%)`,
        filter: "blur(6px)",
        animation: reducedMotion ? "none" : "heroFloat 9s ease-in-out infinite",
      }} />
      <div style={{
        position: "absolute", top: -40, right: 0, bottom: -40,
        width: "55%", overflow: "hidden",
        transform: `translate3d(${px * 0.5}px, ${py * 0.5}px, 0)`,
        transition: "transform 0.8s cubic-bezier(0.22,1,0.36,1)",
      }} className="hero-img-wrap">
        <img
          src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1200&q=85"
          alt="Dental care"
          style={{
            width: "100%", height: "100%", objectFit: "cover",
            filter: "brightness(0.92) contrast(1.05)",
            transform: loaded ? "scale(1)" : "scale(1.1)",
            transition: "transform 1.8s cubic-bezier(0.22,1,0.36,1)",
          }}
        />
        <div style={{
          position: "absolute", inset: 0,
          background: `linear-gradient(135deg, ${T.cream}D0 0%, ${T.cream}20 50%, transparent 100%)`,
        }} />
        <div style={{
          position: "absolute", inset: 0,
          background: `linear-gradient(to top, ${T.cream} 0%, transparent 30%)`,
        }} />
      </div>

      <div className="hero-content" style={{
        position: "relative", zIndex: 5,
        padding: "0 clamp(24px, 5vw, 80px)",
        maxWidth: 900, width: "100%",
        paddingTop: 180,
      }}>
        <div style={{
          opacity: loaded ? 1 : 0,
          transform: loaded ? "none" : "translateY(20px)",
          transition: "all 0.8s cubic-bezier(0.22,1,0.36,1) 0.2s",
          display: "flex", alignItems: "center", gap: 16, marginBottom: 28,
        }}>
          <div style={{ width: 48, height: 1, background: T.terracotta }} />
          <span style={{
            fontFamily: FONT.sans, fontSize: "0.72rem", fontWeight: 600,
            letterSpacing: "0.18em", textTransform: "uppercase", color: T.terracotta,
          }}>Est. 2004 · Private Dental Clinic</span>
        </div>

        <div style={{ marginBottom: 28 }}>
          <WordReveal
            text="Where gentle care"
            tag="h1"
            delay={0.3}
            style={{
              fontFamily: FONT.serif, fontWeight: 400, fontStyle: "italic",
              fontSize: "clamp(2.8rem, 7.5vw, 6.5rem)", lineHeight: 0.95,
              letterSpacing: "-0.03em", color: T.espresso, margin: 0,
            }}
          />
          <WordReveal
            text="meets beautiful smiles"
            tag="h1"
            delay={0.5}
            style={{
              fontFamily: FONT.serif, fontWeight: 400, fontStyle: "italic",
              fontSize: "clamp(2.8rem, 7.5vw, 6.5rem)", lineHeight: 0.95,
              letterSpacing: "-0.03em", color: T.espresso, margin: 0,
            }}
          />
        </div>

        <div style={{
          opacity: loaded ? 1 : 0,
          transform: loaded ? "none" : "translateY(30px)",
          transition: "all 0.9s cubic-bezier(0.22,1,0.36,1) 0.8s",
          maxWidth: 440, marginBottom: 44,
        }}>
          <p style={{
            fontFamily: FONT.sans, fontSize: "1rem", lineHeight: 1.75,
            color: T.mocha, fontWeight: 400,
          }}>
            Personalized dental excellence for those who value their health and comfort. Twenty years of trusted care in the heart of the city.
          </p>
        </div>

        <div style={{
          display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap",
          opacity: loaded ? 1 : 0,
          transform: loaded ? "none" : "translateY(30px)",
          transition: "all 0.9s cubic-bezier(0.22,1,0.36,1) 1s",
        }}>
          <a href="#contact" onClick={(e) => { e.preventDefault(); document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" }); }}
            style={{
              fontFamily: FONT.sans, fontSize: "0.8rem", fontWeight: 600,
              letterSpacing: "0.08em", textTransform: "uppercase",
              color: T.bone, background: T.espresso, padding: "16px 36px",
              textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 12,
              transition: "all 0.4s cubic-bezier(0.22,1,0.36,1)",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = T.terracotta; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = T.espresso; e.currentTarget.style.transform = "none"; }}
          >
            <span>Schedule a Visit</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 17L17 7M17 7H7M17 7V17"/></svg>
          </a>
          <a href="tel:+15551234567" style={{
            fontFamily: FONT.sans, fontSize: "0.8rem", fontWeight: 500,
            letterSpacing: "0.04em", color: T.mocha, textDecoration: "none",
            padding: "16px 8px", transition: "color 0.3s",
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = T.espresso}
          onMouseLeave={(e) => e.currentTarget.style.color = T.mocha}
          >
            or call (555) 123-4567
          </a>
        </div>
      </div>

      <div style={{
        position: "absolute", bottom: 28, right: "clamp(24px, 5vw, 80px)",
        display: "flex", alignItems: "center", gap: 12,
        opacity: loaded ? 1 : 0, transition: "opacity 1.5s ease 1.4s",
      }}>
        <span style={{
          fontFamily: FONT.sans, fontSize: "0.62rem", fontWeight: 500,
          letterSpacing: "0.2em", textTransform: "uppercase", color: T.muted,
          writingMode: "vertical-rl",
        }}>Scroll</span>
        <div style={{
          width: 1, height: 56,
          background: `linear-gradient(to bottom, ${T.sand}, transparent)`,
          animation: "pulse 2.5s ease infinite",
        }} />
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:.3} 50%{opacity:1} }
        @keyframes heroFloat { 0%,100%{transform:translate3d(0,0,0)} 50%{transform:translate3d(-12px,14px,0)} }
        @media(max-width:900px) { .hero-img-wrap { width:100%!important; opacity:0.35!important; } .hero-content {padding-top: 130px!important; } .hero-orb{opacity:.5} }
        @media(max-width:620px) { .hero-content {padding-top: 110px!important} }
      `}</style>
    </section>
  );
}

/* ═══════════════════════════════════════════
   EDITORIAL MARQUEE
   ═══════════════════════════════════════════ */
function EditorialMarquee() {
  const items = ["General Dentistry", "Cosmetic Treatments", "Orthodontics", "Teeth Whitening", "Dental Implants", "Emergency Care", "Periodontics", "Pediatric Care"];
  return (
    <div style={{
      borderTop: `1px solid ${T.warm}`, borderBottom: `1px solid ${T.warm}`,
      padding: "18px 0", overflow: "hidden", background: T.cream,
    }}>
      <div style={{
        display: "flex", gap: 64, width: "max-content",
        animation: "marquee 35s linear infinite",
      }}>
        {[...items, ...items].map((item, i) => (
          <span key={i} style={{
            fontFamily: FONT.serif, fontSize: "0.95rem", fontStyle: "italic",
            color: T.muted, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 20,
          }}>
            <span style={{ width: 4, height: 4, borderRadius: "50%", background: T.terracotta, display: "inline-block", flexShrink: 0 }} />
            {item}
          </span>
        ))}
      </div>
      <style>{`@keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
    </div>
  );
}

/* ═══════════════════════════════════════════
   SERVICES — asymmetric editorial cards
   ═══════════════════════════════════════════ */
function Services() {
  const services = [
    { num: "01", title: "General\nDentistry", desc: "Comprehensive examinations, professional cleanings, and preventive care tailored to maintain your long-term oral health.", icon: "◐" },
    { num: "02", title: "Cosmetic\nDentistry", desc: "Veneers, bonding, and complete smile makeovers designed to enhance your natural beauty with subtle refinement.", icon: "✦" },
    { num: "03", title: "Teeth\nWhitening", desc: "Professional-grade whitening treatments that deliver natural-looking brightness in a single comfortable session.", icon: "◎" },
    { num: "04", title: "Dental\nImplants", desc: "Permanent solutions crafted from premium materials that restore both function and confidence seamlessly.", icon: "⬡" },
    { num: "05", title: "Orthodontic\nTreatment", desc: "Invisible aligners and modern braces for discreet, effective straightening — at every stage of life.", icon: "◇" },
    { num: "06", title: "Emergency\nDental Care", desc: "Same-day care for urgent dental needs. Pain relief and expert treatment when you need it most.", icon: "✚" },
  ];

  return (
    <section id="services" style={{
      padding: "clamp(80px, 12vw, 160px) clamp(24px, 5vw, 80px)",
      background: T.bone,
    }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40,
          marginBottom: "clamp(56px, 8vw, 96px)", alignItems: "end",
        }} className="svc-header">
          <div>
            <Reveal>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
                <div style={{ width: 40, height: 1, background: T.terracotta }} />
                <span style={{
                  fontFamily: FONT.sans, fontSize: "0.68rem", fontWeight: 600,
                  letterSpacing: "0.2em", textTransform: "uppercase", color: T.terracotta,
                }}>Our Services</span>
              </div>
            </Reveal>
            <WordReveal
              text="Treatments crafted with precision & care"
              tag="h2"
              delay={0.1}
              style={{
                fontFamily: FONT.serif, fontWeight: 400, fontStyle: "italic",
                fontSize: "clamp(2rem, 4.5vw, 3.6rem)", lineHeight: 1.05,
                letterSpacing: "-0.02em", color: T.espresso, margin: 0,
              }}
            />
          </div>
          <Reveal delay={0.3} style={{ maxWidth: 380, justifySelf: "end" }}>
            <p style={{
              fontFamily: FONT.sans, fontSize: "0.92rem", lineHeight: 1.75,
              color: T.mocha,
            }}>
              Every treatment begins with understanding. We combine decades of expertise with a genuine commitment to your comfort and wellbeing.
            </p>
          </Reveal>
        </div>

        <div style={{
          display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
          gap: 2, background: T.warm,
        }} className="svc-grid">
          {services.map((s, i) => (
            <Reveal key={i} delay={i * 0.07} y={40}>
              <div
                style={{
                  background: T.bone, padding: "clamp(28px, 3.5vw, 48px)",
                  position: "relative", cursor: "pointer",
                  transition: "all 0.5s cubic-bezier(0.22,1,0.36,1)",
                  height: "100%", display: "flex", flexDirection: "column",
                  minHeight: 260,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = T.cream;
                  e.currentTarget.querySelector(".svc-bar").style.transform = "scaleX(1)";
                  e.currentTarget.querySelector(".svc-icon").style.transform = "rotate(-8deg) scale(1.1)";
                  e.currentTarget.querySelector(".svc-arrow").style.opacity = "1";
                  e.currentTarget.querySelector(".svc-arrow").style.transform = "translate(0,0)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = T.bone;
                  e.currentTarget.querySelector(".svc-bar").style.transform = "scaleX(0)";
                  e.currentTarget.querySelector(".svc-icon").style.transform = "none";
                  e.currentTarget.querySelector(".svc-arrow").style.opacity = "0";
                  e.currentTarget.querySelector(".svc-arrow").style.transform = "translate(-8px, 8px)";
                }}
              >
                <div className="svc-bar" style={{
                  position: "absolute", top: 0, left: 0, right: 0, height: 2,
                  background: T.terracotta, transform: "scaleX(0)", transformOrigin: "left",
                  transition: "transform 0.5s cubic-bezier(0.22,1,0.36,1)",
                }} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
                  <span style={{
                    fontFamily: FONT.sans, fontSize: "0.6rem", fontWeight: 600,
                    letterSpacing: "0.12em", color: T.sand,
                  }}>{s.num}</span>
                  <span className="svc-icon" style={{
                    fontSize: "1.4rem", opacity: 0.6, transition: "all 0.5s cubic-bezier(0.22,1,0.36,1)",
                  }}>{s.icon}</span>
                </div>
                <h3 style={{
                  fontFamily: FONT.serif, fontWeight: 400, fontStyle: "italic",
                  fontSize: "clamp(1.3rem, 2.2vw, 1.7rem)", lineHeight: 1.15,
                  color: T.espresso, marginBottom: 14, whiteSpace: "pre-line",
                }}>{s.title}</h3>
                <p style={{
                  fontFamily: FONT.sans, fontSize: "0.84rem", lineHeight: 1.7,
                  color: T.muted, flex: 1,
                }}>{s.desc}</p>
                <div className="svc-arrow" style={{
                  opacity: 0, transform: "translate(-8px, 8px)",
                  transition: "all 0.4s cubic-bezier(0.22,1,0.36,1)",
                  marginTop: 20, color: T.terracotta,
                }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M7 17L17 7M17 7H7M17 7V17"/></svg>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <style>{`
        @media(max-width:900px) { .svc-header{grid-template-columns:1fr!important} .svc-grid{grid-template-columns:1fr!important} }
        @media(min-width:901px) and (max-width:1100px) { .svc-grid{grid-template-columns:repeat(2,1fr)!important} }
      `}</style>
    </section>
  );
}

/* ═══════════════════════════════════════════
   ABOUT — editorial split, offset imagery
   ═══════════════════════════════════════════ */
function About() {
  const [ref, vis] = useInView();
  const yrs = useCountUp(20, 2400, vis);
  const pts = useCountUp(20, 2400, vis);
  const team = useCountUp(30, 2400, vis);

  return (
    <section id="about" ref={ref} style={{
      padding: "clamp(80px, 12vw, 160px) clamp(24px, 5vw, 80px)",
      background: T.espresso, color: T.cream, position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: 0, opacity: 0.015,
        backgroundImage: `radial-gradient(${T.cream} 1px, transparent 1px)`,
        backgroundSize: "32px 32px",
      }} />

      <div style={{
        maxWidth: 1280, margin: "0 auto",
        display: "grid", gridTemplateColumns: "5fr 6fr", gap: "clamp(40px, 6vw, 100px)",
        alignItems: "center",
      }} className="about-grid">
        <div style={{ position: "relative" }}>
          <Reveal x={-40} y={0}>
            <div style={{ position: "relative" }}>
              <div style={{ overflow: "hidden", aspectRatio: "3/4" }}>
                <img src="https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=800&q=80" alt="Dental care" style={{
                  width: "100%", height: "100%", objectFit: "cover",
                  filter: "brightness(0.9) saturate(0.9)",
                }} />
              </div>
              <div style={{
                position: "absolute", bottom: -40, right: -40,
                width: "55%", aspectRatio: "4/5",
                overflow: "hidden", border: `5px solid ${T.espresso}`,
              }}>
                <img src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=600&q=80" alt="Modern clinic" style={{
                  width: "100%", height: "100%", objectFit: "cover",
                  filter: "brightness(0.9)",
                }} />
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.4}>
            <div style={{
              position: "absolute", top: 24, left: -20, background: T.terracotta,
              padding: "22px 28px", color: T.cream, zIndex: 5,
            }}>
              <div style={{ fontFamily: FONT.serif, fontSize: "2.5rem", fontStyle: "italic", lineHeight: 1 }}>{yrs}+</div>
              <div style={{ fontFamily: FONT.sans, fontSize: "0.68rem", letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 500, opacity: 0.8, marginTop: 2 }}>Years of Practice</div>
            </div>
          </Reveal>
        </div>

        <div style={{ paddingBottom: 40 }}>
          <Reveal>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
              <div style={{ width: 40, height: 1, background: T.terracotta }} />
              <span style={{
                fontFamily: FONT.sans, fontSize: "0.68rem", fontWeight: 600,
                letterSpacing: "0.2em", textTransform: "uppercase", color: T.terracotta,
              }}>About Klaas</span>
            </div>
          </Reveal>

          <WordReveal
            text="A philosophy built on trust, comfort & excellence"
            tag="h2"
            delay={0.1}
            style={{
              fontFamily: FONT.serif, fontWeight: 400, fontStyle: "italic",
              fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", lineHeight: 1.1,
              letterSpacing: "-0.02em", color: T.cream, margin: "0 0 24px",
            }}
          />

          <Reveal delay={0.3}>
            <p style={{
              fontFamily: FONT.sans, fontSize: "0.92rem", lineHeight: 1.8,
              color: `${T.cream}88`, maxWidth: 480, marginBottom: 40,
            }}>
              Our clinic was founded on a simple belief: exceptional dental care should feel calm, personal, and unhurried. We invest in the latest technology and continuing education so every patient receives treatments rooted in both science and genuine compassion.
            </p>
          </Reveal>

          <Reveal delay={0.4}>
            <div style={{ display: "flex", flexDirection: "column", gap: 20, marginBottom: 48 }}>
              {[
                ["Personalized Approach", "Every treatment plan is crafted around your unique needs, not a one-size-fits-all template."],
                ["Advanced Technology", "Digital imaging, laser treatments, and pain-free procedures using the latest innovations."],
                ["Genuine Compassion", "We listen first. Your comfort and understanding guide every decision we make together."],
              ].map(([title, desc], i) => (
                <div key={i} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                  <div style={{
                    width: 32, height: 32, minWidth: 32, borderRadius: "50%",
                    border: `1px solid ${T.cream}20`, display: "grid", placeItems: "center",
                    fontFamily: FONT.serif, fontSize: "0.85rem", fontStyle: "italic",
                    color: T.terracotta, marginTop: 2,
                  }}>{i + 1}</div>
                  <div>
                    <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: "1.05rem", color: T.cream, marginBottom: 2 }}>{title}</div>
                    <div style={{ fontFamily: FONT.sans, fontSize: "0.82rem", color: `${T.cream}55`, lineHeight: 1.65 }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.5}>
            <div style={{
              display: "flex", gap: 48, paddingTop: 32,
              borderTop: `1px solid ${T.cream}12`,
            }}>
              {[
                { val: `${pts}K+`, label: "Treatments" },
                { val: `${team}+`, label: "Specialists" },
                { val: "4.9", label: "Patient Rating" },
              ].map((s, i) => (
                <div key={i}>
                  <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: "1.8rem", color: T.terracotta, lineHeight: 1 }}>{s.val}</div>
                  <div style={{ fontFamily: FONT.sans, fontSize: "0.66rem", letterSpacing: "0.14em", textTransform: "uppercase", color: `${T.cream}40`, marginTop: 4, fontWeight: 500 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      <style>{`@media(max-width:900px){.about-grid{grid-template-columns:1fr!important}}`}</style>
    </section>
  );
}

/* ═══════════════════════════════════════════
   BEFORE/AFTER SMILE SLIDER — WOW feature
   ═══════════════════════════════════════════ */
function SmileSlider() {
  const [pos, setPos] = useState(50);
  const containerRef = useRef(null);
  const dragging = useRef(false);

  const handleMove = useCallback((clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    setPos(x * 100);
  }, []);

  useEffect(() => {
    const up = () => { dragging.current = false; };
    const mm = (e) => { if (dragging.current) handleMove(e.clientX); };
    const tm = (e) => { if (dragging.current) handleMove(e.touches[0].clientX); };
    window.addEventListener("mouseup", up);
    window.addEventListener("mousemove", mm);
    window.addEventListener("touchend", up);
    window.addEventListener("touchmove", tm, { passive: true });
    return () => { window.removeEventListener("mouseup", up); window.removeEventListener("mousemove", mm); window.removeEventListener("touchend", up); window.removeEventListener("touchmove", tm); };
  }, [handleMove]);

  return (
    <section id="transformations" style={{
      padding: "clamp(80px, 12vw, 160px) clamp(24px, 5vw, 80px)",
      background: T.cream,
    }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "clamp(48px, 7vw, 80px)" }}>
          <Reveal>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
              <div style={{ width: 40, height: 1, background: T.terracotta }} />
              <span style={{
                fontFamily: FONT.sans, fontSize: "0.68rem", fontWeight: 600,
                letterSpacing: "0.2em", textTransform: "uppercase", color: T.terracotta,
              }}>Transformations</span>
              <div style={{ width: 40, height: 1, background: T.terracotta }} />
            </div>
          </Reveal>
          <WordReveal
            text="See the difference a smile makes"
            tag="h2"
            delay={0.1}
            style={{
              fontFamily: FONT.serif, fontWeight: 400, fontStyle: "italic",
              fontSize: "clamp(2rem, 4vw, 3.2rem)", lineHeight: 1.1,
              letterSpacing: "-0.02em", color: T.espresso, margin: "0 0 16px",
            }}
          />
          <Reveal delay={0.3}>
            <p style={{
              fontFamily: FONT.sans, fontSize: "0.92rem", lineHeight: 1.75,
              color: T.mocha, maxWidth: 440, margin: "0 auto",
            }}>
              Drag the slider to reveal our patient's transformation. Real results, no filters.
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.2}>
          <div
            ref={containerRef}
            onMouseDown={() => { dragging.current = true; }}
            onTouchStart={() => { dragging.current = true; }}
            style={{
              position: "relative", width: "100%", aspectRatio: "16/9",
              overflow: "hidden", cursor: "col-resize",
              background: T.parchment, userSelect: "none",
              maxWidth: 900, margin: "0 auto",
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1606265752439-1f18756aa5fc?w=1200&q=80"
              alt="After treatment"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
              draggable={false}
            />
            <div style={{
              position: "absolute", inset: 0,
              clipPath: `inset(0 ${100 - pos}% 0 0)`,
            }}>
              <img
                src="https://images.unsplash.com/photo-1629909615184-74f495363b67?w=1200&q=80"
                alt="Before treatment"
                style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.85) saturate(0.8)" }}
                draggable={false}
              />
            </div>

            <div style={{
              position: "absolute", top: 0, bottom: 0, left: `${pos}%`,
              width: 2, background: T.cream, transform: "translateX(-50%)",
              boxShadow: "0 0 12px rgba(0,0,0,0.15)",
            }} />

            <div style={{
              position: "absolute", top: "50%", left: `${pos}%`,
              transform: "translate(-50%, -50%)",
              width: 52, height: 52, borderRadius: "50%",
              background: T.cream, border: `2px solid ${T.warm}`,
              display: "grid", placeItems: "center",
              boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
              zIndex: 10,
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={T.espresso} strokeWidth="2">
                <path d="M8 4l-6 8 6 8" /><path d="M16 4l6 8-6 8" />
              </svg>
            </div>

            <div style={{
              position: "absolute", bottom: 20, left: 20,
              fontFamily: FONT.sans, fontSize: "0.68rem", fontWeight: 600,
              letterSpacing: "0.15em", textTransform: "uppercase",
              color: T.cream, background: `${T.espresso}B0`, padding: "6px 14px",
            }}>Before</div>
            <div style={{
              position: "absolute", bottom: 20, right: 20,
              fontFamily: FONT.sans, fontSize: "0.68rem", fontWeight: 600,
              letterSpacing: "0.15em", textTransform: "uppercase",
              color: T.cream, background: `${T.terracotta}D0`, padding: "6px 14px",
            }}>After</div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════
   TEAM — editorial portrait cards
   ═══════════════════════════════════════════ */
function Team() {
  const members = [
  {
    name: "Dr. Helen Kato",
    role: "Lead Dentist",
    img: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=500&q=80",
    exp: "15 years"
  },
  {
    name: "Dr. Robert Thurman",
    role: "Orthodontist",
    img: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=500&q=80",
    exp: "12 years"
  },
  {
    name: "Dr. Amara Osei",
    role: "Cosmetic Specialist",
    img: "https://images.pexels.com/photos/5327585/pexels-photo-5327585.jpeg",
    exp: "10 years"
  }
];

  return (
    <section id="team" style={{
      padding: "clamp(80px, 12vw, 160px) clamp(24px, 5vw, 80px)",
      background: T.parchment,
    }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div style={{ maxWidth: 560, marginBottom: "clamp(48px, 8vw, 88px)" }}>
          <Reveal>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
              <div style={{ width: 40, height: 1, background: T.terracotta }} />
              <span style={{
                fontFamily: FONT.sans, fontSize: "0.68rem", fontWeight: 600,
                letterSpacing: "0.2em", textTransform: "uppercase", color: T.terracotta,
              }}>The Team</span>
            </div>
          </Reveal>
          <WordReveal
            text="People you can trust with your smile"
            tag="h2"
            delay={0.1}
            style={{
              fontFamily: FONT.serif, fontWeight: 400, fontStyle: "italic",
              fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.1,
              letterSpacing: "-0.02em", color: T.espresso, margin: 0,
            }}
          />
        </div>

        <div style={{
          display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
          gap: "clamp(16px, 2.5vw, 32px)",
        }} className="team-grid">
          {members.map((m, i) => (
            <Reveal key={i} delay={i * 0.12} y={50 + i * 15}>
              <div
                style={{
                  position: "relative", overflow: "hidden",
                  marginTop: i === 1 ? "clamp(32px, 5vw, 64px)" : 0,
                  transition: "transform 0.6s cubic-bezier(0.22,1,0.36,1), box-shadow 0.6s",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-8px)";
                  e.currentTarget.style.boxShadow = `0 24px 64px ${T.espresso}18`;
                  e.currentTarget.querySelector("img").style.transform = "scale(1.04)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "none";
                  e.currentTarget.style.boxShadow = "none";
                  e.currentTarget.querySelector("img").style.transform = "scale(1)";
                }}
              >
                <div style={{ aspectRatio: "3/4", overflow: "hidden", background: T.warm }}>
                  <img src={m.img} alt={m.name} style={{
                    width: "100%", height: "100%", objectFit: "cover",
                    filter: "brightness(0.95) saturate(0.9)",
                    transition: "transform 0.7s cubic-bezier(0.22,1,0.36,1)",
                  }} />
                </div>
                <div style={{ padding: "20px 4px 0" }}>
                  <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: "1.2rem", color: T.espresso }}>{m.name}</div>
                  <div style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4,
                  }}>
                    <span style={{ fontFamily: FONT.sans, fontSize: "0.78rem", color: T.muted }}>{m.role}</span>
                    <span style={{ fontFamily: FONT.sans, fontSize: "0.68rem", color: T.sand, fontWeight: 500 }}>{m.exp}</span>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <style>{`@media(max-width:700px){.team-grid{grid-template-columns:1fr!important;max-width:400px;margin:0 auto}}`}</style>
    </section>
  );
}

/* ═══════════════════════════════════════════
   TESTIMONIALS — editorial quote
   ═══════════════════════════════════════════ */
function Testimonials() {
  const [active, setActive] = useState(0);
  const reviews = [
    { text: "From the moment I walked in, I felt genuinely cared for. Dr. Kato took the time to explain everything, and the results were beyond what I imagined possible. My smile has never looked better.", name: "Sarah Mitchell", location: "Patient since 2019" },
    { text: "After years of dental anxiety, Klaas changed everything for me. The team's patience and gentleness made each visit comfortable. I actually look forward to my appointments now.", name: "James Thornton", location: "Patient since 2020" },
    { text: "The cosmetic work I had done here was transformative — not just for my teeth, but for my confidence. Professional, warm, and absolutely meticulous in their craft.", name: "Priya Desai", location: "Patient since 2021" },
  ];

  useEffect(() => {
    const t = setInterval(() => setActive((p) => (p + 1) % reviews.length), 6000);
    return () => clearInterval(t);
  }, []);

  return (
    <section style={{
      padding: "clamp(80px, 12vw, 140px) clamp(24px, 5vw, 80px)",
      background: T.bone,
    }}>
      <div style={{ maxWidth: 880, margin: "0 auto" }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 40, height: 1, background: T.terracotta }} />
              <span style={{
                fontFamily: FONT.sans, fontSize: "0.68rem", fontWeight: 600,
                letterSpacing: "0.2em", textTransform: "uppercase", color: T.terracotta,
              }}>Kind Words</span>
              <div style={{ width: 40, height: 1, background: T.terracotta }} />
            </div>
          </div>
        </Reveal>

        <div style={{ position: "relative", minHeight: 280, textAlign: "center" }}>
          <div style={{
            fontFamily: FONT.serif, fontSize: "clamp(6rem, 15vw, 12rem)",
            fontStyle: "italic", color: `${T.warm}80`, lineHeight: 0.6,
            position: "absolute", top: -20, left: "50%", transform: "translateX(-50%)",
            pointerEvents: "none", userSelect: "none",
          }}>"</div>

          {reviews.map((r, i) => (
            <div key={i} style={{
              position: i === active ? "relative" : "absolute",
              top: 0, left: 0, right: 0,
              opacity: i === active ? 1 : 0,
              transform: i === active ? "translateY(0)" : "translateY(24px)",
              transition: "all 0.65s cubic-bezier(0.22,1,0.36,1)",
              pointerEvents: i === active ? "auto" : "none",
            }}>
              <p style={{
                fontFamily: FONT.serif, fontStyle: "italic",
                fontSize: "clamp(1.15rem, 2.2vw, 1.6rem)", lineHeight: 1.65,
                color: T.walnut, maxWidth: 680, margin: "0 auto 32px",
                position: "relative", zIndex: 2,
              }}>
                {r.text}
              </p>
              <div style={{
                fontFamily: FONT.sans, fontWeight: 600, fontSize: "0.88rem",
                color: T.espresso,
              }}>{r.name}</div>
              <div style={{
                fontFamily: FONT.sans, fontSize: "0.74rem", color: T.muted, marginTop: 4,
              }}>{r.location}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 44 }}>
          {reviews.map((_, i) => (
            <button key={i} onClick={() => setActive(i)} style={{
              width: i === active ? 40 : 10, height: 10, borderRadius: 5,
              background: i === active ? T.terracotta : T.warm,
              border: "none", cursor: "pointer",
              transition: "all 0.4s cubic-bezier(0.22,1,0.36,1)",
            }} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════
   CTA — editorial contact
   ═══════════════════════════════════════════ */
function CTA() {
  return (
    <section id="contact" style={{
      padding: "clamp(80px, 12vw, 140px) clamp(24px, 5vw, 80px)",
      background: T.cream,
    }}>
      <div style={{
        maxWidth: 1100, margin: "0 auto",
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: "clamp(32px, 5vw, 72px)",
        alignItems: "center",
      }} className="cta-grid">
        <Reveal x={-30} y={0}>
          <div style={{ aspectRatio: "4/5", overflow: "hidden" }}>
            <img src="https://images.unsplash.com/photo-1629909615184-74f495363b67?w=800&q=80" alt="Book appointment" style={{
              width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.92)",
            }} />
          </div>
        </Reveal>

        <div>
          <Reveal>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
              <div style={{ width: 40, height: 1, background: T.terracotta }} />
              <span style={{
                fontFamily: FONT.sans, fontSize: "0.68rem", fontWeight: 600,
                letterSpacing: "0.2em", textTransform: "uppercase", color: T.terracotta,
              }}>Get in Touch</span>
            </div>
          </Reveal>

          <WordReveal
            text="Your healthier smile starts with one conversation"
            tag="h2"
            delay={0.1}
            style={{
              fontFamily: FONT.serif, fontWeight: 400, fontStyle: "italic",
              fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", lineHeight: 1.1,
              letterSpacing: "-0.02em", color: T.espresso, margin: "0 0 20px",
            }}
          />

          <Reveal delay={0.3}>
            <p style={{
              fontFamily: FONT.sans, fontSize: "0.92rem", lineHeight: 1.8,
              color: T.mocha, maxWidth: 400, marginBottom: 36,
            }}>
              Whether you're ready to book or simply have a question, we're here. No pressure, no rush — just genuine care from the very first hello.
            </p>
          </Reveal>

          <Reveal delay={0.4}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 40 }}>
              {[
                ["hello@klaas.com", "mailto:hello@klaas.com"],
                ["(555) 123-4567", "tel:+15551234567"],
                ["123 Harley Street, London W1G 6AX", "#"],
              ].map(([text, href], i) => (
                <a key={i} href={href} style={{
                  fontFamily: FONT.sans, fontSize: "0.88rem", color: T.walnut,
                  textDecoration: "none", display: "flex", alignItems: "center", gap: 12,
                  transition: "color 0.3s",
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = T.terracotta}
                onMouseLeave={(e) => e.currentTarget.style.color = T.walnut}
                >
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: T.terracotta, flexShrink: 0 }} />
                  {text}
                </a>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.5}>
            <a href="#"
              style={{
                fontFamily: FONT.sans, fontSize: "0.8rem", fontWeight: 600,
                letterSpacing: "0.08em", textTransform: "uppercase",
                color: T.bone, background: T.espresso, padding: "18px 44px",
                textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 14,
                transition: "all 0.4s cubic-bezier(0.22,1,0.36,1)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = T.terracotta;
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = `0 12px 40px ${T.terracotta}40`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = T.espresso;
                e.currentTarget.style.transform = "none";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              Book Your Visit
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 17L17 7M17 7H7M17 7V17"/></svg>
            </a>
          </Reveal>
        </div>
      </div>

      <style>{`@media(max-width:900px){.cta-grid{grid-template-columns:1fr!important}}`}</style>
    </section>
  );
}

/* ═══════════════════════════════════════════
   FOOTER
   ═══════════════════════════════════════════ */
function Footer() {
  return (
    <footer style={{
      background: T.espresso, color: T.cream,
      padding: "clamp(48px, 6vw, 80px) clamp(24px, 5vw, 80px) 32px",
    }}>
      <div style={{
        maxWidth: 1280, margin: "0 auto",
        display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 48,
      }} className="ft-grid">
        <div>
          <div style={{
            fontFamily: FONT.serif, fontStyle: "italic", fontSize: "1.8rem",
            color: T.cream, marginBottom: 16,
          }}>Klaas</div>
          <p style={{
            fontFamily: FONT.sans, fontSize: "0.85rem", color: `${T.cream}50`,
            lineHeight: 1.75, maxWidth: 280,
          }}>
            Private dental excellence, where every smile is crafted with care, precision, and genuine warmth.
          </p>
          <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
            {["Tw", "Fb", "Li"].map((s) => (
              <a key={s} href="#" style={{
                width: 36, height: 36, display: "grid", placeItems: "center",
                border: `1px solid ${T.cream}15`, color: `${T.cream}50`,
                fontFamily: FONT.sans, fontSize: "0.65rem", fontWeight: 600,
                textDecoration: "none", transition: "all 0.3s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = T.terracotta; e.currentTarget.style.color = T.terracotta; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = `${T.cream}15`; e.currentTarget.style.color = `${T.cream}50`; }}
              >{s}</a>
            ))}
          </div>
        </div>

        {[
          { title: "Treatments", items: ["General Dentistry", "Cosmetic Work", "Teeth Whitening", "Implants", "Orthodontics"] },
          { title: "Clinic", items: ["About Us", "Our Team", "Gallery", "Reviews", "Careers"] },
          { title: "Contact", items: ["hello@klaas.com", "(555) 123-4567", "123 Harley Street", "Book Online"] },
        ].map((col) => (
          <div key={col.title}>
            <div style={{
              fontFamily: FONT.sans, fontSize: "0.68rem", fontWeight: 600,
              letterSpacing: "0.16em", textTransform: "uppercase",
              color: T.terracotta, marginBottom: 20,
            }}>{col.title}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {col.items.map((item) => (
                <a key={item} href="#" style={{
                  fontFamily: FONT.sans, fontSize: "0.84rem", color: `${T.cream}40`,
                  textDecoration: "none", transition: "color 0.25s",
                }}
                onMouseEnter={(e) => e.target.style.color = `${T.cream}90`}
                onMouseLeave={(e) => e.target.style.color = `${T.cream}40`}
                >{item}</a>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div style={{
        maxWidth: 1280, margin: "48px auto 0", paddingTop: 24,
        borderTop: `1px solid ${T.cream}0C`,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: 12,
      }}>
        <span style={{ fontFamily: FONT.sans, fontSize: "0.7rem", color: `${T.cream}30` }}>
          © 2026 Klaas Dental Clinic. All rights reserved.
        </span>
        <span style={{ fontFamily: FONT.sans, fontSize: "0.7rem", color: `${T.cream}30` }}>
          Designed by <span style={{ color: T.terracotta }}>Oivee</span>
        </span>
      </div>

      <style>{`
        @media(max-width:800px){.ft-grid{grid-template-columns:1fr 1fr!important}}
        @media(max-width:480px){.ft-grid{grid-template-columns:1fr!important}}
      `}</style>
    </footer>
  );
}

/* ═══════════════════════════════════════════
   APP ROOT
   ═══════════════════════════════════════════ */
export default function App() {
  return (
    <div>
      <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; font-size: 16px; }
        body { background: ${T.cream}; color: ${T.espresso}; -webkit-font-smoothing: antialiased; overflow-x: hidden; font-family: ${FONT.sans}; }
        ::selection { background: ${T.terracotta}30; color: ${T.espresso}; }
        a { cursor: pointer; }
        img { user-select: none; -webkit-user-drag: none; }
        @media (max-width: 640px) {
          html { font-size: 15px; }
          section { scroll-margin-top: 72px; }
        }
        @media (hover: none) {
          a, button, [role="button"] { -webkit-tap-highlight-color: transparent; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
        }
      `}</style>

      <Grain />
      <Navbar />
      <Hero />
      <EditorialMarquee />
      <Services />
      <About />
      <SmileSlider />
      <Team />
      <Testimonials />
      <CTA />
      <Footer />
    </div>
  );
}

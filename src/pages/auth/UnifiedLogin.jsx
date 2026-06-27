import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  ArrowRight,
  Atom,
  Sigma,
  Leaf,
  ArrowUpRight,
  Type,
  Braces,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { toast } from "@/store/toastStore";
import { useLanguage } from "@/i18n/LanguageProvider";
import { getPostLoginRedirect, isPathAllowedForRole, loginWithSecretKey } from "@/lib/auth";

// Secret-key formatting/validation — unchanged from the existing login logic.
const KEY_LENGTH = 16;
const formatKey = (raw) => raw.match(/.{1,4}/g)?.join("-") ?? "";
const cleanKey = (input) => input.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, KEY_LENGTH);

const EYES = [
  { cx: 110, cy: 124 },
  { cx: 150, cy: 124 },
];
const MAX_TRAVEL = 5;

function pupilOffset(eye, p) {
  if (!p) return { x: 0, y: 0 };
  const dx = p.x - eye.cx;
  const dy = p.y - eye.cy;
  const d = Math.hypot(dx, dy) || 1;
  const r = Math.min(d, MAX_TRAVEL);
  return { x: (dx / d) * r, y: (dy / d) * r };
}

function RobotMascot({ svgRef, pointer, mode }) {
  const cover = mode === "cover";
  const peek = mode === "peek";
  const p = peek ? { x: 130, y: 260 } : pointer;
  const lp = pupilOffset(EYES[0], p);
  const rp = pupilOffset(EYES[1], p);

  const handT = "transform 0.5s cubic-bezier(0.34, 1.26, 0.5, 1)";
  const eyeT = "transform 0.12s ease-out";

  const leftHand = cover
    ? "translate(44px,-78px) rotate(8deg)"
    : peek
    ? "translate(44px,-40px) rotate(5deg)"
    : "rotate(-8deg)";
  const rightHand = cover
    ? "translate(-44px,-78px) rotate(-8deg)"
    : peek
    ? "translate(-44px,-40px) rotate(-5deg)"
    : "rotate(8deg)";

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 260 300"
      width="100%"
      height="100%"
      style={{ maxWidth: 300, display: "block", overflow: "visible" }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rbody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E9E6FA" />
        </linearGradient>
        <linearGradient id="rscreen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#241E57" />
          <stop offset="100%" stopColor="#15112F" />
        </linearGradient>
        <linearGradient id="reye" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#5EE7F7" />
        </linearGradient>
        <radialGradient id="raura" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.30" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
        </radialGradient>
        <filter id="soft" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDev="4" />
        </filter>
        <filter id="big" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDev="14" />
        </filter>
      </defs>

      <ellipse cx="130" cy="158" rx="118" ry="128" fill="url(#raura)" filter="url(#big)" />
      <ellipse cx="130" cy="268" rx="64" ry="13" fill="#4B3F86" opacity="0.18" filter="url(#soft)" />

      <g className="vl-robot">
        <rect x="127" y="50" width="6" height="32" rx="3" fill="#CBC6EC" />
        <circle className="vl-tip" cx="130" cy="48" r="13" fill="#7C3AED" filter="url(#soft)" />
        <circle cx="130" cy="48" r="6" fill="#C9B6FF" />
        <rect x="118" y="162" width="24" height="26" rx="7" fill="#D7D2F0" />
        <rect x="88" y="182" width="84" height="66" rx="26" fill="url(#rbody)" stroke="#DCD7F4" strokeWidth="1.5" />
        <circle cx="130" cy="214" r="16" fill="#1B1740" />
        <circle cx="130" cy="214" r="20" fill="none" stroke="#22D3EE" strokeOpacity="0.55" strokeWidth="2" />
        <path d="M126 207 L126 221 L139 214 Z" fill="#46E6F5" filter="url(#soft)" />
        <path d="M126 207 L126 221 L139 214 Z" fill="#BFFBFF" />
        <rect x="66" y="78" width="128" height="94" rx="30" fill="url(#rbody)" stroke="#DCD7F4" strokeWidth="1.5" />
        <rect x="82" y="92" width="96" height="64" rx="22" fill="url(#rscreen)" />
        <path d="M90 100 Q120 96 150 100 L120 116 Z" fill="#FFFFFF" opacity="0.06" />

        {!cover &&
          EYES.map((e, i) => {
            const off = i === 0 ? lp : rp;
            return (
              <g key={i}>
                <circle cx={e.cx} cy={e.cy} r="15" fill="#22D3EE" opacity="0.45" filter="url(#soft)" />
                <g style={{ transform: `translate(${off.x}px, ${off.y}px)`, transition: eyeT }}>
                  <rect x={e.cx - 8} y={e.cy - 11} width="16" height="22" rx="8" fill="url(#reye)" />
                  <circle cx={e.cx + 3} cy={e.cy - 5} r="2.6" fill="#FFFFFF" />
                </g>
              </g>
            );
          })}
        {cover &&
          EYES.map((e, i) => (
            <path
              key={i}
              d={`M${e.cx - 9} ${e.cy - 1} Q ${e.cx} ${e.cy + 9} ${e.cx + 9} ${e.cy - 1}`}
              fill="none"
              stroke="#5EE7F7"
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}

        <g style={{ transformBox: "view-box", transformOrigin: "66px 202px", transform: leftHand, transition: handT }}>
          <rect x="44" y="178" width="46" height="50" rx="20" fill="url(#rbody)" stroke="#DCD7F4" strokeWidth="1.5" />
          <ellipse cx="60" cy="194" rx="11" ry="15" fill="#FFFFFF" opacity="0.5" />
        </g>
        <g style={{ transformBox: "view-box", transformOrigin: "194px 202px", transform: rightHand, transition: handT }}>
          <rect x="170" y="178" width="46" height="50" rx="20" fill="url(#rbody)" stroke="#DCD7F4" strokeWidth="1.5" />
          <ellipse cx="200" cy="194" rx="11" ry="15" fill="#FFFFFF" opacity="0.5" />
        </g>
      </g>
    </svg>
  );
}

const GLYPHS = [
  { Icon: Leaf, color: "#10B981", size: 30, top: "20%", left: "8%", delay: "0s" },
  { Icon: Atom, color: "#F59E0B", size: 38, top: "10%", left: "34%", delay: "0.6s" },
  { Icon: Sigma, color: "#5B8DEF", size: 38, top: "22%", right: "12%", delay: "1.1s" },
  { Icon: ArrowUpRight, color: "#7C3AED", size: 32, top: "52%", right: "16%", delay: "1.7s" },
  { Icon: Type, color: "#DB2777", size: 32, bottom: "16%", left: "16%", delay: "2.2s" },
  { Icon: Braces, color: "#EC4899", size: 32, bottom: "12%", right: "30%", delay: "2.7s" },
];

export default function UnifiedLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, language, setLanguage } = useLanguage();
  const signIn = useAuthStore((s) => s.signIn);

  const [pointer, setPointer] = useState(null);
  const [tab, setTab] = useState("email");
  const [focusSecret, setFocusSecret] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secret, setSecret] = useState(""); // stores the cleaned 16-char raw key

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const svgRef = useRef(null);
  const rafRef = useRef(0);

  const requestedRedirect = location.state?.from?.pathname || null;

  useEffect(() => {
    function onMove(e) {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 260;
      const y = ((e.clientY - rect.top) / rect.height) * 300;
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        setPointer({ x, y });
      });
    }
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const mode = focusSecret ? (showSecret ? "peek" : "cover") : "idle";

  // ── Auth logic — unchanged behaviour, only the surrounding UI is new ──────────

  // Read role + status straight from the freshly-hydrated auth store (signIn /
  // loginWithSecretKey both call refreshSession before resolving) and route.
  function routeAfterLogin() {
    const { profile, academy } = useAuthStore.getState();
    const status = profile?.status ?? "active";

    if (status === "pending_payment" || status === "rejected") {
      navigate("/approval-status", { replace: true });
      return;
    }

    const roleHome = getPostLoginRedirect(profile, academy);
    const target =
      requestedRedirect && isPathAllowedForRole(profile?.role, requestedRedirect)
        ? requestedRedirect
        : roleHome;

    toast.success("Welcome back!");
    navigate(target, { replace: true });
  }

  async function handleEmailLogin() {
    setError("");
    if (!email.trim() || !password) {
      setError(t("login.invalidCredentials"));
      return;
    }
    setLoading(true);
    try {
      const { error: signInError } = await signIn(email.trim(), password);
      if (signInError) {
        setError(friendlyAuthError(signInError, t));
        return;
      }
      routeAfterLogin();
    } catch {
      setError(t("login.networkError"));
    } finally {
      setLoading(false);
    }
  }

  async function handleSecretLogin() {
    setError("");
    if (secret.length !== KEY_LENGTH) {
      setError(t("login.invalidKey"));
      return;
    }
    setLoading(true);
    try {
      const { error: keyError } = await loginWithSecretKey(secret);
      if (keyError) {
        setError(keyError.message ?? t("login.genericError"));
        return;
      }
      routeAfterLogin();
    } catch {
      setError(t("login.networkError"));
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit() {
    if (loading) return;
    if (tab === "email") handleEmailLogin();
    else handleSecretLogin();
  }

  const onEnter = (e) => {
    if (e.key === "Enter") handleSubmit();
  };

  // ── UI ────────────────────────────────────────────────────────────────────────

  const fieldBox = {
    display: "flex", alignItems: "center", gap: 10,
    background: "#F4F3FB", border: "1.5px solid #ECEAF6",
    borderRadius: 13, padding: "13px 15px",
  };
  const navLink = { color: "#5B5F7E", fontSize: 15, fontWeight: 500, cursor: "pointer", textDecoration: "none" };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(180deg,#FCFBFE 0%,#F4EFFB 55%,#EFE9FA 100%)", fontFamily: "'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", color: "#1E2147", position: "relative" }}>
      <style>{`
        @keyframes vl-float { 0%,100%{ transform: translateY(0) } 50%{ transform: translateY(-10px) } }
        @keyframes vl-bob   { 0%,100%{ transform: translateY(0) } 50%{ transform: translateY(-7px)  } }
        @keyframes vl-pulse { 0%,100%{ opacity:.4 } 50%{ opacity:.85 } }
        .vl-glyph  { animation: vl-float 6s ease-in-out infinite; }
        .vl-robot  { animation: vl-bob   4s ease-in-out infinite; }
        .vl-tip    { animation: vl-pulse 2.2s ease-in-out infinite; }
        .vl-field:focus-within { border-color:#7C3AED !important; background:#fff !important; }
        .vl-field input { outline:none; border:none; background:transparent; width:100%; font-size:15px; color:#1E2147; }
        .vl-field input::placeholder { color:#A7ABC6; }
        .vl-signin:hover { transform: translateY(-1px); box-shadow:0 14px 30px rgba(20,18,40,.30); }
        @media (prefers-reduced-motion:reduce){ .vl-glyph,.vl-robot,.vl-tip{ animation:none } }
      `}</style>

      <div style={{ position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(124,58,237,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.05) 1px,transparent 1px)", backgroundSize:"44px 44px", pointerEvents:"none" }} />

      {/* NAV */}
      <nav style={{ position:"relative", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"20px 40px", maxWidth:1280, margin:"0 auto", flexWrap:"wrap", gap:14 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, fontWeight:700, fontSize:20 }}>
          <span style={{ width:38, height:38, borderRadius:11, background:"linear-gradient(135deg,#7C3AED,#22D3EE)", display:"grid", placeItems:"center" }}>
            <Atom size={20} color="#fff" />
          </span>
          <span>Visio<span style={{ color:"#7C3AED" }}>Lab</span></span>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:30 }}>
          <Link to="/" style={{ ...navLink, color:"#1E2147", fontWeight:600 }}>{t("nav.home")}</Link>
          <Link to="/pricing" style={navLink}>{t("nav.pricing")}</Link>
          <Link to="/about" style={navLink}>{t("nav.about")}</Link>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:18 }}>
          <div role="group" aria-label="Language" style={{ display:"flex", background:"#EFEAFA", borderRadius:10, padding:3, fontSize:13, fontWeight:600 }}>
            {[{ code:"en", label:"EN" }, { code:"ur", label:"UR" }].map(({ code, label }) => {
              const active = language === code;
              return (
                <button key={code} type="button" aria-pressed={active} onClick={() => setLanguage(code)}
                  style={{ padding:"5px 12px", borderRadius:8, background: active ? "#fff" : "transparent", color: active ? "#7C3AED" : "#8A7FB0", border:"none", cursor:"pointer", fontWeight:600, fontSize:13, fontFamily:"inherit" }}>
                  {label}
                </button>
              );
            })}
          </div>
          <Link to="/login" style={{ ...navLink, color:"#1E2147", fontWeight:600 }}>{t("nav.signIn")}</Link>
          <button onClick={() => navigate("/signup")} style={{ background:"#16142B", color:"#fff", border:"none", borderRadius:11, padding:"11px 20px", fontWeight:600, fontSize:14, cursor:"pointer" }}>{t("nav.getStarted")}</button>
        </div>
      </nav>

      {/* HERO */}
      <div style={{ position:"relative", maxWidth:1280, margin:"0 auto", padding:"10px 40px 60px", display:"flex", gap:40, alignItems:"center", flexWrap:"wrap" }}>

        {/* LEFT */}
        <div style={{ flex:"1 1 440px", position:"relative", minHeight:560 }}>
          <h1 style={{ fontSize:46, fontWeight:800, lineHeight:1.08, margin:0, letterSpacing:"-0.02em" }}>
            {t("login.tagline")}<br />
            <span style={{ color:"#7C5CFF" }}>{t("login.tagline2")}</span>
          </h1>

          <div style={{ position:"relative", height:420, marginTop:6 }}>
            {GLYPHS.map((g, i) => {
              const Icon = g.Icon;
              return (
                <div key={i} className="vl-glyph" style={{ position:"absolute", top:g.top, left:g.left, right:g.right, bottom:g.bottom, animationDelay:g.delay }}>
                  <Icon size={g.size} color={g.color} strokeWidth={2.2} />
                </div>
              );
            })}
            <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <RobotMascot svgRef={svgRef} pointer={pointer} mode={mode} />
            </div>
          </div>

          <div style={{ marginTop:14 }}>
            <p style={{ fontSize:18, fontStyle:"italic", color:"#3A3D63", maxWidth:440, margin:"0 0 12px" }}>
              "See the science. Solve the equation. Remember it forever."
            </p>
            <p style={{ fontSize:12, fontWeight:700, letterSpacing:"0.12em", color:"#9A8FC0", margin:0 }}>
              PUNJAB TEXTBOOK BOARD · CLASS 9–12
            </p>
          </div>
        </div>

        {/* RIGHT — form card */}
        <div style={{ flex:"0 1 440px", minWidth:340 }}>
          <div style={{ background:"#fff", borderRadius:26, padding:"38px 36px", boxShadow:"0 30px 70px -25px rgba(60,45,110,0.35)", border:"1px solid #F0ECF9" }}>
            <h2 style={{ fontSize:34, fontWeight:800, margin:"0 0 6px", letterSpacing:"-0.02em" }}>{t("login.welcomeBack")}</h2>
            <p style={{ color:"#7A7E9C", fontSize:15, margin:"0 0 24px" }}>{t("login.signInToContinue")}</p>

            {/* TABS */}
            <div style={{ display:"flex", background:"#F4F2FB", borderRadius:14, padding:5, marginBottom:24 }}>
              {[{ id:"email", label:t("login.emailMethod"), Icon:Mail }, { id:"secret", label:t("login.secretMethod"), Icon:KeyRound }].map((tItem) => {
                const active = tab === tItem.id;
                const Icon = tItem.Icon;
                return (
                  <button key={tItem.id} onClick={() => { setTab(tItem.id); setFocusSecret(false); setError(""); }}
                    style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:8, padding:"11px", borderRadius:10, border: active ? "1px solid #ECEAF6" : "1px solid transparent", background: active ? "#fff" : "transparent", boxShadow: active ? "0 4px 10px rgba(60,45,110,0.08)" : "none", color: active ? "#1E2147" : "#8A8EAB", fontWeight:600, fontSize:14.5, cursor:"pointer" }}>
                    <Icon size={17} color={active ? "#7C3AED" : "#8A8EAB"} />
                    {tItem.label}
                  </button>
                );
              })}
            </div>

            {/* ERROR */}
            {error && (
              <p style={{ color:"#DC2626", fontSize:13.5, marginBottom:12, background:"#FEF2F2", border:"1px solid #FECACA", borderRadius:10, padding:"9px 13px" }}>
                {error}
              </p>
            )}

            {tab === "email" ? (
              <>
                <label style={{ display:"flex", alignItems:"center", gap:7, fontSize:14, fontWeight:600, color:"#2A2D52", marginBottom:8 }}>
                  <Mail size={16} color="#7C3AED" /> {t("login.email")}
                </label>
                <div className="vl-field" style={{ ...fieldBox, marginBottom:20 }}>
                  <input type="email" placeholder={t("login.emailPlaceholder")} value={email} onChange={(e) => { setEmail(e.target.value); if (error) setError(""); }} onKeyDown={onEnter} />
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                  <label style={{ fontSize:14, fontWeight:600, color:"#2A2D52" }}>{t("login.password")}</label>
                  <Link to="/forgot-password" style={{ fontSize:13.5, fontWeight:600, color:"#7C3AED", cursor:"pointer", textDecoration:"none" }}>{t("login.forgot")}</Link>
                </div>
                <div className="vl-field" style={{ ...fieldBox, marginBottom:26 }}>
                  <input type={showSecret ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => { setPassword(e.target.value); if (error) setError(""); }} onFocus={() => setFocusSecret(true)} onBlur={() => setFocusSecret(false)} onKeyDown={onEnter} />
                  <button onClick={() => setShowSecret((s) => !s)} style={{ background:"none", border:"none", cursor:"pointer", display:"grid", placeItems:"center", padding:0 }} aria-label={showSecret ? "Hide" : "Show"}>
                    {showSecret ? <EyeOff size={18} color="#8A8EAB" /> : <Eye size={18} color="#8A8EAB" />}
                  </button>
                </div>
              </>
            ) : (
              <>
                <label style={{ display:"flex", alignItems:"center", gap:7, fontSize:14, fontWeight:600, color:"#2A2D52", marginBottom:8 }}>
                  <KeyRound size={16} color="#7C3AED" /> {t("login.secretKeyLabel")}
                </label>
                <div className="vl-field" style={{ ...fieldBox, marginBottom:26 }}>
                  <input type={showSecret ? "text" : "password"} placeholder="XXXX-XXXX-XXXX-XXXX" value={formatKey(secret)} onChange={(e) => { setSecret(cleanKey(e.target.value)); if (error) setError(""); }} onFocus={() => setFocusSecret(true)} onBlur={() => setFocusSecret(false)} onKeyDown={onEnter} style={{ letterSpacing:"0.08em" }} />
                  <button onClick={() => setShowSecret((s) => !s)} style={{ background:"none", border:"none", cursor:"pointer", display:"grid", placeItems:"center", padding:0 }} aria-label={showSecret ? "Hide" : "Show"}>
                    {showSecret ? <EyeOff size={18} color="#8A8EAB" /> : <Eye size={18} color="#8A8EAB" />}
                  </button>
                </div>
              </>
            )}

            {/* SIGN IN BUTTON */}
            <button
              className="vl-signin"
              onClick={handleSubmit}
              disabled={loading}
              style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:"center", gap:8, padding:"15px", borderRadius:14, border:"none", background:"#16142B", color:"#fff", fontWeight:700, fontSize:16, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, boxShadow:"0 10px 24px rgba(20,18,40,.22)", transition:"transform .15s ease, box-shadow .15s ease" }}
            >
              {loading ? `${t("login.signIn")}…` : <>{t("login.signIn")} <ArrowRight size={18} /></>}
            </button>

            <div style={{ height:1, background:"#EFECF7", margin:"24px 0 18px" }} />
            <p style={{ textAlign:"center", fontSize:14.5, color:"#7A7E9C", margin:0 }}>
              {t("login.noAccount")}{" "}
              <Link to="/signup" style={{ color:"#7C3AED", fontWeight:700, cursor:"pointer", textDecoration:"none" }}>{t("login.signUpStudent")}</Link>
            </p>
          </div>
          <p style={{ textAlign:"center", fontSize:13, color:"#9A9EBC", marginTop:18 }}>
            © 2026 Code Nexus Ltd. · PTB Visual Learning
          </p>
        </div>
      </div>
    </div>
  );
}

// Turn a Supabase auth error into a friendly, localised message. Offline /
// fetch failures become a network message; bad-credential codes become the
// invalid-credentials message; everything else falls back to generic.
function friendlyAuthError(error, t) {
  const msg = (error?.message || "").toLowerCase();
  if (!navigator.onLine || msg.includes("fetch") || msg.includes("network")) {
    return t("login.networkError");
  }
  if (msg.includes("invalid login") || msg.includes("credentials")) {
    return t("login.invalidCredentials");
  }
  return error?.message || t("login.genericError");
}

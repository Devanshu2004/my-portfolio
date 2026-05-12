import Link from "next/link";

export default function AIFaceGenerator() {
  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", background: "#fff" }}>
      {/* Navbar */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, height: 72, background: "rgba(255,255,255,0.97)", backdropFilter: "blur(8px)", borderBottom: "1px solid rgba(0,0,0,0.08)", display: "flex", alignItems: "center" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 40px", display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          <Link href="/" style={{ fontFamily: "'Crimson Text', serif", fontSize: "1.5rem", fontWeight: 700, color: "#0C0000" }}>Devanshu Joshi</Link>
          <Link href="/" style={{ fontSize: "0.9rem", fontWeight: 500, color: "#4a4a4a" }}>← Go back</Link>
        </div>
      </nav>

      <div style={{ paddingTop: 72, maxWidth: 900, margin: "0 auto", padding: "120px 40px 80px" }}>

        <h2 style={{ fontFamily: "'Crimson Text', serif", fontSize: "clamp(2rem,5vw,3.5rem)", fontWeight: 600, color: "#0C0000", marginBottom: 40 }}>AI Face Generator</h2>

        <h4 style={{ fontFamily: "'Crimson Text', serif", fontSize: "1.5rem", fontWeight: 600, color: "#0C0000", marginBottom: 16 }}>Description</h4>
        <p style={{ color: "#4a4a4a", lineHeight: 1.85, marginBottom: 40, fontSize: "0.95rem" }}>
          This was a personal project and also a sub-project during my internship at AQe Digital. During the interview video call round for the AI-Interview project, the interviewer was supposed to be an AI-generated video for phase-1 deployment. The Neural Network was trained with 1000 epochs and 468 facial landmark points aligned with different phonetic translations.
        </p>

        {/* YouTube embed */}
        <div style={{ position: "relative", width: "100%", paddingTop: "56.25%", margin: "0 0 48px", borderRadius: 8, overflow: "hidden", background: "#000" }}>
          <iframe
            src="https://www.youtube.com/embed/YgNQQnXV6bI"
            title="AI Face Generator Demo"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: "none" }}
          />
        </div>

        <h4 style={{ fontFamily: "'Crimson Text', serif", fontSize: "1.5rem", fontWeight: 600, color: "#0C0000", marginBottom: 16 }}>GitHub Repo</h4>
        <p style={{ color: "#4a4a4a", lineHeight: 1.85, marginBottom: 24, fontSize: "0.95rem" }}>
          The demo of the backend of phase-1 is available on my GitHub repository. Click on the button below to access my repository.
        </p>
        <a
          href="https://github.com/Devanshu2004/Face-Animator"
          target="_blank"
          rel="noreferrer"
          style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "12px 28px", background: "#0C0000", color: "#fff",
            fontWeight: 600, fontSize: "0.9rem", borderRadius: 4,
            textDecoration: "none", transition: "background 0.2s",
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
          </svg>
          GitHub Repo
        </a>

      </div>
    </div>
  );
}

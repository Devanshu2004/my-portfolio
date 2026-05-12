import Link from "next/link";

export default function AIInterviewSystem() {
  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", background: "#fff" }}>
      {/* Navbar */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, height: 72, background: "rgba(255,255,255,0.97)", backdropFilter: "blur(8px)", borderBottom: "1px solid rgba(0,0,0,0.08)", display: "flex", alignItems: "center" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 40px", display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          <Link href="/" style={{ fontFamily: "'Crimson Text', serif", fontSize: "1.5rem", fontWeight: 700, color: "#0C0000" }}>Devanshu Joshi</Link>
          <Link href="/" style={{ fontSize: "0.9rem", fontWeight: 500, color: "#4a4a4a" }}>← Go Back</Link>
        </div>
      </nav>

      <div style={{ paddingTop: 72, maxWidth: 900, margin: "0 auto", padding: "120px 40px 80px" }}>

        <h2 style={{ fontFamily: "'Crimson Text', serif", fontSize: "clamp(2rem,5vw,3.5rem)", fontWeight: 600, color: "#0C0000", marginBottom: 12 }}>AI-Interview System</h2>

        {/* YouTube embed — exact URL from the page */}
        <div style={{ position: "relative", width: "100%", paddingTop: "56.25%", margin: "32px 0 48px", borderRadius: 8, overflow: "hidden", background: "#000" }}>
          <iframe
            src="https://www.youtube.com/embed/TWEC973jaQw"
            title="AI Interview System Demo"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: "none" }}
          />
        </div>

        <h3 style={{ fontFamily: "'Crimson Text', serif", fontSize: "1.8rem", fontWeight: 600, color: "#0C0000", marginBottom: 20 }}>Description</h3>
        <p style={{ color: "#4a4a4a", lineHeight: 1.85, marginBottom: 20, fontSize: "0.95rem" }}>
          This project employs diverse tools, including Deep Neural Networks for generating interview video calls, OpenAI&apos;s API for language processing and question generation, and NLTK for vectorizing keywords from candidates&apos; resumes and AI-generated job descriptions, enabling compatibility checks. MySQL is utilized to store all data entries. Additionally, the product incorporates face calibration steps to detect cheating during assessments, such as when candidates appear distracted.
        </p>
        <p style={{ color: "#4a4a4a", lineHeight: 1.85, marginBottom: 20, fontSize: "0.95rem" }}>
          At the conclusion of the assessment, an email is sent to the HR department, containing the results of the candidate in the form of a dashboard. This dashboard is then displayed to the candidate after a specified period. This product has the potential to save significant time for numerous companies that frequently conduct mass hiring, thereby streamlining and simplifying their workflows.
        </p>
        <p style={{ color: "#4a4a4a", lineHeight: 1.85, fontSize: "0.95rem" }}>
          I was not permitted to share the product&apos;s Web URL or the sample code for the project, which is why I created this video. This video is also available on LinkedIn as a repost on my account and as a post by my Team Lead for this project.
        </p>

      </div>
    </div>
  );
}

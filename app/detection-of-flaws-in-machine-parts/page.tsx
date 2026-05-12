import Image from "next/image";
import Link from "next/link";

export default function FlawDetection() {
  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", background: "#fff" }}>
      {/* Navbar */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, height: 72, background: "rgba(255,255,255,0.97)", backdropFilter: "blur(8px)", borderBottom: "1px solid rgba(0,0,0,0.08)", display: "flex", alignItems: "center" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 40px", display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          <Link href="/" style={{ fontFamily: "'Crimson Text', serif", fontSize: "1.5rem", fontWeight: 700, color: "#0C0000" }}>Devanshu Joshi</Link>
          <Link href="/" style={{ fontSize: "0.9rem", fontWeight: 500, color: "#4a4a4a" }}>← Go Back</Link>
        </div>
      </nav>

      <div style={{ paddingTop: 72, maxWidth: 1000, margin: "0 auto", padding: "120px 40px 80px" }}>

        <h2 style={{ fontFamily: "'Crimson Text', serif", fontSize: "clamp(2rem,4vw,3rem)", fontWeight: 600, color: "#0C0000", marginBottom: 32 }}>Detection of Flaws in Machine Parts</h2>

        {/* Prototype photo — first thing on page, full width */}
        <Image
          src="/images/IMG_7457-1024x768.jpg"
          alt="img 7457"
          width={900}
          height={675}
          style={{ width: "100%", height: "auto", borderRadius: 8, marginBottom: 48, display: "block" }}
          priority
        />

        {/* Story */}
        <h3 style={{ fontFamily: "'Crimson Text', serif", fontSize: "1.8rem", fontWeight: 600, color: "#0C0000", marginBottom: 20 }}>Story</h3>
        <p style={{ color: "#4a4a4a", lineHeight: 1.85, marginBottom: 16, fontSize: "0.95rem" }}>
          Detection of flaws in machine parts, or DFMP for short, was one of the project ideas I came up with while working as a WordPress Developer at Growmore. During a meeting with our client, &quot;Innovative Engineering Products,&quot; the CEO shared a recurring concern. He mentioned that he had received machine parts with deformations, some of which were not immediately apparent to the naked eye. This prompted me to develop a prototype to address this issue.
        </p>
        <p style={{ color: "#4a4a4a", lineHeight: 1.85, marginBottom: 16, fontSize: "0.95rem" }}>
          My college professor suggested I apply for a government grant. Initially, I planned to use Computer Vision to solve the problem, but the budget was around $600, and I only received a grant of $90. So, I switched to another approach and used an Ultrasonic Sensor instead. Although this approach increased the processing time, it achieved the goal of finding a cost-effective solution.
        </p>
        <p style={{ color: "#4a4a4a", lineHeight: 1.85, marginBottom: 56, fontSize: "0.95rem" }}>
          After numerous failed attempts and guidance from faculties, I finally achieved my goal and successfully designed the prototype.
        </p>

        {/* Working and Results */}
        <h3 style={{ fontFamily: "'Crimson Text', serif", fontSize: "1.8rem", fontWeight: 600, color: "#0C0000", marginBottom: 20 }}>Working and Results</h3>
        <p style={{ color: "#4a4a4a", lineHeight: 1.85, marginBottom: 16, fontSize: "0.95rem" }}>
          During the training phase, a 3D Point Cloud is provided as a reference. The test object is then placed on a circular platform, and the testing process commences. The platform rotates 360 degrees, generating a point cloud data of one level at a time. The sensor then elevates by one tick in the vertical direction, repeating the process until the entire test object&apos;s point cloud is captured. If the machine detects any anomalies, it precisely indicates the exact location of the error or defect.
        </p>
        <p style={{ color: "#4a4a4a", lineHeight: 1.85, marginBottom: 40, fontSize: "0.95rem" }}>
          Below are three images depicting the results. A toy farmer was subjected for the prototype evaluation, and intentionally damaged from its top to make it difficult to detect with the naked eye. The blue point cloud represents ideal farmer data, the red colored plot indicates the test object, and the final image highlights the actual defect in red.
        </p>

        {/* Three result images — each labelled, stacked vertically like original */}
        <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
          {[
            { src: "/images/Screenshot-5.20.43.png", alt: "screenshot 2025 08 02 at 5.20.43 pm", label: "Ideal Object" },
            { src: "/images/Screenshot-5.20.38.png", alt: "screenshot 2025 08 02 at 5.20.38 pm", label: "Test Object" },
            { src: "/images/Screenshot-5.20.56.png", alt: "screenshot 2025 08 02 at 5.20.56 pm", label: "Error Plot" },
          ].map(({ src, alt, label }) => (
            <div key={label}>
              <h5 style={{ fontFamily: "'Crimson Text', serif", fontSize: "1.1rem", fontWeight: 600, color: "#0C0000", marginBottom: 12 }}>{label}</h5>
              <Image
                src={src}
                alt={alt}
                width={900}
                height={600}
                style={{ width: "100%", height: "auto", borderRadius: 8, display: "block" }}
              />
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

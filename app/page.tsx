"use client";

import { useState } from "react";
import Image from "next/image";
import { MapPin, Phone, Mail, ExternalLink } from "lucide-react";

/* ── SOCIAL ICONS ── */
const LinkedInSVG = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/>
    <rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>
  </svg>
);
const GitHubSVG = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
  </svg>
);
const InstaSVG = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
  </svg>
);

/* ── NAVBAR ── */
function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <a href="/" className="navbar-logo">Devanshu Joshi</a>
          <div className="navbar-links">
            <a href="/">Home</a>
            <a href="#about-me">About Me</a>
            <a href="#vlog">Projects</a>
            <a href="#gear">Experience &amp; Education</a>
            <a href="#contact">Get In Touch</a>
            <a href="#contact" className="navbar-cta">Let&apos;s Talk</a>
          </div>
          <button onClick={() => setOpen(!open)} style={{ display: "none" }} className="mobile-hamburger" aria-label="Menu">
            <span /><span /><span />
          </button>
        </div>
      </nav>
      {open && (
        <div style={{ position: "fixed", inset: 0, background: "#fff", zIndex: 200, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 32 }}>
          <button onClick={() => setOpen(false)} style={{ position: "absolute", top: 24, right: 24, background: "none", border: "none", fontSize: 32, cursor: "pointer" }}>×</button>
          {[["Home", "/"], ["About Me", "#about-me"], ["Projects", "#vlog"], ["Experience & Education", "#gear"], ["Get In Touch", "#contact"]].map(([label, href]) => (
            <a key={label} href={href} onClick={() => setOpen(false)} style={{ fontFamily: "Crimson Text, serif", fontSize: "2rem", fontWeight: 600, color: "#0C0000" }}>{label}</a>
          ))}
        </div>
      )}
    </>
  );
}

/* ── HERO ── */
function Hero() {
  return (
    <section className="hero-section" id="home">
      <div className="hero-overlay" />
      <div className="hero-inner">
        {/* Left: Big name */}
        <div className="hero-left">
          <h1 className="hero-h1 anim-slide-left">Devanshu<br />Joshi</h1>
        </div>

        {/* Absolutely-positioned photo — sits between left & right, anchored to bottom */}
        <div className="hero-photo-wrap">
          <Image
            src="/images/subject-2-1-laptop.png"
            alt="subject 2"
            width={400}
            height={400}
            priority
            style={{ objectFit: "contain", height: "auto", maxHeight: "70vh" }}
          />
        </div>

        {/* Right: role + description */}
        <div className="hero-right anim-fade-right">
          <div className="hero-divider" />
          <p className="hero-role">Data Scientist</p>
          <p className="hero-desc">
            Data scientist specializing in neural networks, statistical modeling, and end-to-end ML pipeline development, advancing the field through graduate research and practical applications.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ── SKILLS ── */
const SKILLS = [
  "Python","SQL","Flask API","Tensorflow","AI/ML","AWS",
  "Statistics","BigQuery","Tableau","Public Speaking",
  "Story Telling","Critical Thinking","Vector Database","Neural Networks",
];

function Skills() {
  return (
    <section className="skills-section">
      <div className="skills-inner">
        <p className="skills-label">My Skills</p>
        <div className="skills-divider" />
        <div className="skills-grid">
          {SKILLS.map(s => <span key={s} className="skill-tag">{s}</span>)}
        </div>
      </div>
    </section>
  );
}

/* ── ABOUT ── */
function About() {
  return (
    <section className="about-section" id="about-me">
      <div className="about-inner">
        <div>
          <h2 className="section-heading">About Me</h2>
          <p className="about-text">
            I am a curious individual who is fond about searching for valuable insights from nearly everything and get the best out of it.
          </p>
          <p className="about-text">
            Growing up in a family that prioritized education above all else, I&apos;ve cultivated expertise in various fields. I&apos;ve never been confined to a single path of development; instead, I&apos;ve consistently pushed myself to advance in education, research, music, and even sports. In addition to my role as a Data Scientist, I excel as a lecturer, play the intermediate guitar, and am a great tennis player.
          </p>
          <p className="connect-label">Let&apos;s Connect</p>
          <div className="social-links">
            <a href="https://www.linkedin.com/in/devanshu-joshi-2614d" target="_blank" rel="noreferrer" className="social-link"><LinkedInSVG /> LinkedIn</a>
            <a href="https://www.instagram.com/devanshujoshi__" target="_blank" rel="noreferrer" className="social-link"><InstaSVG /> Instagram</a>
            <a href="https://github.com/Devanshu2004" target="_blank" rel="noreferrer" className="social-link"><GitHubSVG /> GitHub</a>
          </div>

        </div>
        <div className="about-right">
          {/* This is the actual profile photo shown in the About section */}
          <Image src="/images/subject-small.png" alt="subject" width={300} height={266} className="about-photo" />
        </div>
      </div>
    </section>
  );
}

/* ── EXTRA CIRCULARS SLIDER ── */
const SLIDES = [
  {
    title: "AI Club",
    content: [
      "Since childhood, I have been passionate about performing and delivering speeches that leave a lasting impression on my audience. During my undergraduate studies, I focused on learning machine learning algorithms and wanted to share this knowledge with my juniors. One day, I approached my Head of Department about starting a college club. She was supportive but suggested I begin within the department and gradually expand my reach.",
      "The AI Club was initially established exclusively for the IT Department. My team and I developed a comprehensive timeline for the club, incorporating various activities, learning sessions, industry expert presentations, and project development opportunities. The inaugural session began in the college's smallest laboratory with just 15 members, but membership gradually expanded until we required the large auditorium to accommodate approximately 300 participants.",
      "I thoroughly enjoyed performing on stage and imparting new knowledge to everyone. Recently, my team and I organized an entire college-level hackathon, which yielded some truly captivating ideas.",
    ],
    images: [{ src: "/images/Subject-2-r9plzqrguzm4o1alagv4cuau78o7rnokz8a8uacwdq.png", alt: "AI Club", full: true }],
  },
  {
    title: "Guitarist",
    content: [
      "Alongside my academic pursuits, I also developed a passion for music. In my later years, I began learning the guitar and eventually reached the intermediate level, gaining proficiency in leads, solos, and bar chords. Notably, I've had the privilege of performing thrice in front of an audience of 1200 people at my college events.",
    ],
    images: [
      { src: "/images/7c97f1f2-guitar.jpg", alt: "Playing guitar on stage", full: false },
      { src: "/images/Screenshot-6.33.39-1024x652.png", alt: "College event", full: false },
    ],
  },
  {
    title: "Film Making",
    content: [
      "During my undergraduate years, I was selected as the Social Media lead for my college for the academic year 2024-25. Working on various projects, including recording major college events like Techfest, Navratri (a Gujarati folk festival), and Farewell, my team and I learned a lot of filming and video editing techniques. I got the opportunity to learn, how to get public reach and how to target different age groups with filming.",
    ],
    images: [
      { src: "/images/vlogger-drone.png", alt: "Film making with drone", full: false },
      { src: "/images/Screenshot-8.02.26-1024x640.png", alt: "College film event", full: false },
    ],
  },
  {
    title: "Sports",
    content: [
      "I've always been physically active since childhood. I played football professionally and was the center forward of the state team for a year during middle school. However, when I entered high school, I started going to the gym regularly for an hour and focused more on my studies. As soon as I went to college, I developed an interest in tennis and have been playing it as a sport ever since along with bodybuilding.",
    ],
    images: [{ src: "/images/tennis.avif", alt: "Tennis", full: true }],
  },
];

function ExtraCirculars() {
  const [active, setActive] = useState(0);
  const slide = SLIDES[active];

  return (
    <section style={{ padding: "80px 40px", background: "#F9F5F5", borderTop: "1px solid rgba(0,0,0,0.06)" }}>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>

        {/* Tab strip */}
        <div style={{ display: "flex", gap: 0, marginBottom: 48, borderBottom: "1.5px solid rgba(0,0,0,0.1)" }}>
          {SLIDES.map((s, i) => (
            <button
              key={s.title}
              onClick={() => setActive(i)}
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: "0.875rem",
                fontWeight: 600,
                padding: "12px 28px",
                background: "none",
                border: "none",
                borderBottom: active === i ? "2.5px solid #0C0000" : "2.5px solid transparent",
                color: active === i ? "#0C0000" : "#888",
                cursor: "pointer",
                marginBottom: "-1.5px",
                transition: "color 0.2s, border-color 0.2s",
                whiteSpace: "nowrap",
              }}
            >
              {s.title}
            </button>
          ))}
        </div>

        {/* Slide content — fixed height, scrollable, text left + images right */}
        <div
          key={active}
          style={{
            height: 340,
            overflowY: "auto",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 32,
            alignItems: "start",
            animation: "fadeSlide 0.35s ease both",
            paddingRight: 4,
          }}
        >
          {/* Left: text */}
          <div>
            <h3 style={{ fontFamily: "'Crimson Text', serif", fontSize: "1.8rem", fontWeight: 600, color: "#0C0000", marginBottom: 16 }}>
              {slide.title}
            </h3>
            {slide.content.map((para, i) => (
              <p key={i} style={{ color: "#4a4a4a", lineHeight: 1.85, fontSize: "0.9rem", marginBottom: 12 }}>
                {para}
              </p>
            ))}
          </div>

          {/* Right: image(s) */}
          <div style={{
            display: "grid",
            gridTemplateColumns: slide.images.length === 1 ? "1fr" : "1fr 1fr",
            gap: 10,
          }}>
            {slide.images.map((img) => (
              <Image
                key={img.src}
                src={img.src}
                alt={img.alt}
                width={400}
                height={300}
                style={{
                  width: "100%",
                  height: 280,
                  objectFit: "cover",
                  borderRadius: 8,
                  display: "block",
                }}
              />
            ))}
          </div>
        </div>

        {/* Dot navigation */}
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 36 }}>
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              aria-label={`Slide ${i + 1}`}
              style={{
                width: active === i ? 24 : 8,
                height: 8,
                borderRadius: 4,
                background: active === i ? "#0C0000" : "rgba(0,0,0,0.2)",
                border: "none",
                cursor: "pointer",
                padding: 0,
                transition: "width 0.3s ease, background 0.3s ease",
              }}
            />
          ))}
        </div>

      </div>

      <style>{`
        @keyframes fadeSlide {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
}

/* ── STATS ── */
function Stats() {
  return (
    <section className="stats-section">
      <div className="stats-inner">
        {[
          { label: "Experience", value: "1", suffix: " + year" },
          { label: "Projects", value: "20", suffix: " +" },
          { label: "Clients", value: "15", suffix: " +" },
          { label: "Research Papers Published", value: "3", suffix: " +" },
        ].map(s => (
          <div key={s.label} className="stat-item">
            <p className="stat-label-top">{s.label}</p>
            <div className="stat-number">{s.value}<span className="stat-suffix">{s.suffix}</span></div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── PROJECTS ── */
const PROJECTS = [
  {
    title: "Formula 1 Analytics",
    desc: "Several Formula One fans need to learn more about the sport, and this website aims to provide them with precise analytics results more effectively. The website analyzes all the circuits, drivers, teams, and races. It offers sector and corner analysis for any selected driver, allowing for comparisons and suggestions for improvement.",
    role: "Data Scientist, Backend Developer",
    link: "https://formulaone-analytics.netlify.app/",
    linkLabel: "View Live",
    img: "/images/f1-screenshot.png",
    external: true,
  },
  {
    title: "AI-Interview System",
    desc: "While I was an intern at AQE Digital, we were developing a product that could automate the entire hiring system. Companies receive a large number of applications daily, and the AI Interview System can generate a job description, shortlist candidates based on their resumes, generate three different interview rounds tailored to each candidate, and conduct the interviews making the interview process more effecient.",
    role: "Data Scientist, AI/ML Engineer",
    link: "/ai-interview-system",
    linkLabel: "View Demo Video",
    img: "/images/ai-interview-screenshot.png",
    external: false,
  },
  {
    title: "AI Face Generator",
    desc: "This project was a subpart of the AI Interview System while I was an intern at AQE Digital. The second round of the interview process was supposed to be a video call between the interviewer and the candidate. Since the interview system was designed to automate the entire process, the interviewer was also supposed to be an AI-generated model. AI Face Generator takes text as input and generates a video of an AI Face speaking.",
    role: "AI/ML Engineer",
    link: "/ai-face-generator",
    linkLabel: "View Demo Video",
    img: "/images/ai-face-demo.png",
    external: false,
  },
  {
    title: "Detection of Flaws in Machine Parts",
    desc: "This Government-funded project aimed to develop a cost-effective alternative for detecting deformation defects during the transportation of machine parts. My task was to build a prototype under $90 which could detect these defects. The prototype utilizes ultrasonic sensors to generate 3D images and process them.",
    role: "Data Scientist, AI/ML Engineer",
    link: "/detection-of-flaws-in-machine-parts",
    linkLabel: "View Results",
    img: "/images/machine-real.jpg",
    external: false,
  },
];

function Projects() {
  return (
    <section className="projects-section" id="vlog">
      <div className="projects-inner">
        <h2 className="section-heading" style={{ marginBottom: 60 }}>Featured Projects</h2>
        {PROJECTS.map((p, i) => (
          <div key={p.title} className={`project-card ${i % 2 === 1 ? "reverse" : ""}`}>
            <div className="project-img-wrap">
              <Image src={p.img} alt={p.title} width={560} height={280} style={{ width: "100%", height: 280, objectFit: "cover" }} />
            </div>
            <div>
              <h3 className="project-heading">{p.title}</h3>
              <p className="project-desc">{p.desc}</p>
              <p className="project-role">Role: {p.role}</p>
              <a href={p.link} target={p.external ? "_blank" : "_self"} rel={p.external ? "noreferrer" : ""} className="project-btn">
                {p.linkLabel} <ExternalLink size={14} />
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── EDUCATION + EXPERIENCE ── */
function EduExp() {
  return (
    <section className="edu-exp-section" id="gear">
      <div className="edu-exp-inner">
        <h2 className="section-heading">Education &amp; Experience</h2>
        <div className="edu-exp-grid">
          {/* Education */}
          <div>
            <h3 className="subsection-heading">Education</h3>
            {[
              { level: "Post Graduates", school: "Boston University", degree: "MS in Data Science", period: "2025 - present", location: "Boston, MA, USA" },
              { level: "Undergraduates", school: "V.V.P. Engineering College (GTU)", degree: "BE in Information Technology", period: "2021-2025", gpa: "GPA: 3.7", location: "Rajkot, Gujarat, India" },
              { level: "High School", school: "Shree V.J. Modi School", degree: "High School", period: "2019-2021", gpa: "Score: 84.14%", location: "Rajkot, Gujarat, India" },
            ].map(e => (
              <div key={e.school} className="edu-card">
                <p className="edu-level">{e.level}</p>
                <p className="edu-school">{e.school}</p>
                <p className="edu-degree">{e.degree}</p>
                <div className="edu-meta">
                  <span>{e.period}</span>
                  {e.gpa && <span style={{ fontWeight: 600 }}>{e.gpa}</span>}
                  <span><MapPin size={10} style={{ display: "inline", marginRight: 3 }} />{e.location}</span>
                </div>
              </div>
            ))}
          </div>
          {/* Experience */}
          <div>
            <h3 className="subsection-heading">Experience</h3>
            <div style={{
              maxHeight: 520,
              overflowY: "auto",
              paddingRight: 8,
              scrollbarWidth: "thin",
              scrollbarColor: "#0C0000 rgba(0,0,0,0.08)",
            }}>
            {[
              {
                company: "AQE Digital",
                role: "Data Science Intern",
                period: "Jan 2025 - Apr 2025",
                location: "Ahmedabad, Gujarat, India",
                logo: "/images/elementor/3756d0bd33a2413189b1edf5e40e4082-r9m7hoh5rop31pf6pg25lv7ueytwv139lggohdgzo4.avif",
                points: [
                  "Analyzed and predicted the reliability of Baseball players for a live production website.",
                  "Implemented AI Video Generation software for AI Interview System, to take video calls with candidates.",
                  "Implemented Gaze Tracking Algorithm in the AI Interview System to reduce cheating during evaluation.",
                ],
              },
              {
                company: "Flutura Decision Sciences & Analytics",
                role: "Data Science Intern",
                period: "May 2023 - Jul 2023",
                location: "Remote",
                logo: "/images/elementor/Flutura_Logo-scaled-r9m7itu2z3emwk4fr3v3lq4yw7o021x9xwvtvkkr1k.jpg",
                points: [
                  "Developed ML model to visualize and suggest which product notification to send for eShopping Platform.",
                  "Analyzed a Loan Sanction Dataset to make predictive analysis on whether to approve load or deny the customer with 91.987% accuracy.",
                ],
              },
              {
                company: "Growmore",
                role: "WordPress Developer",
                period: "Jan 2022 - May 2022",
                location: "Rajkot, Gujarat, India",
                logo: "/images/elementor/Screenshot-2025-08-01-at-5.35.07-PM-r9mdms2i7ghxipfh3cyki38yxy0rujireius0mhtbw.png",
                points: [
                  "Implemented website using WordPress for dynamic review system.",
                  "Worked on the employe sided website to implement CRM and HR modules with Google Workspace Integration for the client \"Innovative Engineering Products\".",
                ],
              },
            ].map(exp => (
              <div key={exp.company} className="exp-card">
                <div className="exp-header">
                  <div style={{ flex: 1 }}>
                    <p className="exp-company">{exp.company}</p>
                    <p className="exp-role">{exp.role}</p>
                    <p className="exp-meta">{exp.period} · {exp.location}</p>
                  </div>
                  <Image src={exp.logo} alt={exp.company} width={52} height={52} className="exp-logo" unoptimized />
                </div>
                <div className="exp-body">
                  <ul className="exp-points">
                    {exp.points.map((pt, i) => <li key={i} className="exp-point">{pt}</li>)}
                  </ul>
                </div>
              </div>
            ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── CONTACT ── */
function Contact() {
  const [status, setStatus] = useState<"idle"|"sending"|"sent">("idle");
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setTimeout(() => setStatus("sent"), 1500);
  };
  return (
    <section className="contact-section" id="contact">
      <div className="contact-inner">
        <div>
          <p className="contact-label">Get In Touch</p>
          <h2 className="contact-tagline">
            I&apos;m passionate about collaborating and driving innovation. Let&apos;s connect and explore opportunities!
          </h2>
          <div className="contact-info-item"><MapPin size={18} className="contact-icon" /><span>24 Royce Road, Apt 3, Boston, MA, 02134</span></div>
          <div className="contact-info-item"><Phone size={18} className="contact-icon" /><span>+1(617) 560-0515</span></div>
          <div className="contact-info-item"><Mail size={18} className="contact-icon" /><a href="mailto:devanshu1268@gmail.com" style={{ color: "#0C0000" }}>devanshu1268@gmail.com</a></div>
        </div>
        <form className="contact-form" onSubmit={handleSubmit}>
          <input type="text" className="form-input" placeholder="Your Name" required />
          <input type="email" className="form-input" placeholder="Your Email" required />
          <input type="text" className="form-input" placeholder="Subject" />
          <textarea className="form-input" placeholder="Your Message" rows={5} required style={{ resize: "vertical" }} />
          <button type="submit" className="form-submit" disabled={status !== "idle"}>
            {status === "idle" ? "Send Message" : status === "sending" ? "Sending..." : "✓ Message Sent!"}
          </button>
        </form>
      </div>
    </section>
  );
}

/* ── FOOTER ── */
function Footer() {
  return (
    <footer className="footer">
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
        <span className="footer-logo">Devanshu Joshi</span>
        <p className="footer-text">© {new Date().getFullYear()} Devanshu Joshi. All rights reserved.</p>
        <div style={{ display: "flex", gap: 24 }}>
          <a href="https://www.linkedin.com/in/devanshu-joshi-2614d" target="_blank" rel="noreferrer" style={{ color: "rgba(255,255,255,0.6)", transition: "color 0.2s" }}><LinkedInSVG /></a>
          <a href="https://github.com/Devanshu2004" target="_blank" rel="noreferrer" style={{ color: "rgba(255,255,255,0.6)", transition: "color 0.2s" }}><GitHubSVG /></a>
          <a href="https://www.instagram.com/devanshujoshi__" target="_blank" rel="noreferrer" style={{ color: "rgba(255,255,255,0.6)", transition: "color 0.2s" }}><InstaSVG /></a>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Skills />
        <About />
        <ExtraCirculars />
        <Stats />
        <Projects />
        <EduExp />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

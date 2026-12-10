"use client";

import { useState } from "react";
import { site } from "@/content/site";
import { SplitText, Reveal } from "@/components/motion/Reveal";
import { LinkedInIcon, GitHubIcon, MailIcon, PhoneIcon, DownloadIcon } from "@/components/Icons";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <section id="contact" className="section contact">
      <div className="wrap">
        <p className="sec-num mono">06 / Contact</p>
        <h2 className="contact-big display">
          <SplitText text="Let’s talk." />
        </h2>
        <div className="contact-grid">
          <Reveal className="contact-card">
            <p className="mono">
              <MailIcon size={14} /> Email
            </p>
            <a className="contact-value" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <div className="contact-row">
              <button type="button" className={`copy-btn ${copied ? "is-done" : ""}`} onClick={copy} aria-live="polite">
                {copied ? "Copied" : "Copy email"}
              </button>
            </div>
          </Reveal>
          <Reveal className="contact-card" delay={100}>
            <p className="mono">
              <PhoneIcon size={14} /> Phone
            </p>
            <a className="contact-value" href={site.phoneHref}>
              {site.phone}
            </a>
            <div className="contact-row">
              <a className="copy-btn" href={site.phoneHref}>
                Call
              </a>
            </div>
          </Reveal>
        </div>
        <div className="contact-bottom">
          <p className="resume-line">
            Want my latest résumé?{" "}
            <a href={site.resume} download>
              Click here to download <DownloadIcon size={14} />
            </a>
          </p>
          <div className="socials">
            <a className="icon-link" href={site.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <LinkedInIcon />
            </a>
            <a className="icon-link" href={site.github} target="_blank" rel="noreferrer" aria-label="GitHub">
              <GitHubIcon />
            </a>
            <a className="icon-link" href={`mailto:${site.email}`} aria-label="Email">
              <MailIcon />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

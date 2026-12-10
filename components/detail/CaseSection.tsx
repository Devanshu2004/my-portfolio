import { Reveal } from "@/components/motion/Reveal";

export default function CaseSection({ id, n, label, title, children }: { id: string; n: number; label: string; title?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="cs-sec">
      <p className="cs-label mono">
        <span>{String(n).padStart(2, "0")}</span>
        <span>{label}</span>
      </p>
      {title && (
        <Reveal as="h2" className="cs-h display">
          {title}
        </Reveal>
      )}
      {children}
    </section>
  );
}

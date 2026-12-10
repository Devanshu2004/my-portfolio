import { SplitText, Reveal } from "@/components/motion/Reveal";

export default function SectionHead({ num, title, lede }: { num: string; title: string; lede?: string }) {
  return (
    <div className="sec-head">
      <Reveal as="p" className="sec-num mono" variant="fade">
        {num}
      </Reveal>
      <div>
        <h2 className="sec-title display">
          <SplitText text={title} />
        </h2>
        {lede && (
          <Reveal as="p" className="sec-lede" delay={200}>
            {lede}
          </Reveal>
        )}
      </div>
    </div>
  );
}

import dynamic from "next/dynamic";
import Nav from "@/components/nav/Nav";
import Hero from "@/components/sections/Hero";
import Experience from "@/components/sections/Experience";
import Projects from "@/components/sections/Projects";
import MoreProjects from "@/components/sections/MoreProjects";
import Education from "@/components/sections/Education";
import CoCurriculars from "@/components/sections/CoCurriculars";
import Certifications from "@/components/sections/Certifications";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";
import ScrollMemory from "@/components/nav/ScrollMemory";

const HomeStage = dynamic(() => import("@/components/three/HomeStage"), { ssr: false });

export default function Page() {
  return (
    <>
      <Nav />
      <HomeStage />
      <ScrollMemory />
      <main id="main">
        <Hero />
        <Experience />
        <Projects />
        <MoreProjects />
        <Education />
        <CoCurriculars />
        <Certifications />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

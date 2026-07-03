import AboutHero from "@/components/layouts/aboutPage/AboutHero";
import MissionSection from "@/components/layouts/aboutPage/MissionSection";
import ValuesSection from "@/components/layouts/aboutPage/Values";
import TeamSection from "@/components/layouts/aboutPage/Team";
import AboutCTA from "@/components/layouts/aboutPage/AboutCTA";

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <MissionSection />
      <ValuesSection />
      <TeamSection />
      <AboutCTA logo="/images/logo/liinke-logo-white.svg" />
    </>
  );
}

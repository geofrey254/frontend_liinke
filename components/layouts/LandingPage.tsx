import React from "react";
import { Hero } from "./landingPage/Hero";
import { TrustBar } from "./landingPage/TrustBar";
import { Problem } from "./landingPage/Problem";
import { Features } from "./landingPage/Features";
import { HowItWorks } from "./landingPage/HowItWorks";
import { AccessControl } from "./landingPage/AccessControl";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <Problem />
      <Features />
      <HowItWorks />
      <AccessControl />
    </>
  );
}

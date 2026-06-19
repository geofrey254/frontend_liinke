import React from "react";
import { Hero } from "./landingPage/Hero";
import { TrustBar } from "./landingPage/TrustBar";
import { Problem } from "./landingPage/Problem";
import { Features } from "./landingPage/Features";
import { HowItWorks } from "./landingPage/HowItWorks";
import { AccessControl } from "./landingPage/AccessControl";
import { Analytics } from "./landingPage/Analytics";
import { Industries } from "./landingPage/Industries";
import { Enterprise } from "./landingPage/Enterprise";
import { WhatsComing } from "./landingPage/WhatsComing";
import { CtaFooter } from "./landingPage/CTAFooter";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <Problem />
      <Features />
      <HowItWorks />
      <AccessControl />
      <Analytics />
      <Industries />
      <Enterprise />
      <WhatsComing />
      <CtaFooter />
    </>
  );
}

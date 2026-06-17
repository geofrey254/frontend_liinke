import React from "react";
import { Hero } from "./landingPage/Hero";
import { TrustBar } from "./landingPage/TrustBar";
import { Problem } from "./landingPage/Problem";
import { Features } from "./landingPage/Features";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <Problem />
      <Features />
    </>
  );
}

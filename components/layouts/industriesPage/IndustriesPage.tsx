"use client";

import IndustriesHero from "./IndustriesHero";
import IndustrySection from "./IndustrySection";
import EventMockup from "./mockups/EventMockup";
import IndustriesCTA from "./IndustriesCTA";

export default function IndustriesPage() {
  return (
    <>
      <IndustriesHero />

      {/* Conferences & Summits */}
      <IndustrySection
        id="conferences"
        label="Conferences & Summits"
        headline={
          <>
            Multi-day conferences need
            <br />
            multi-layer access control.
          </>
        }
        intro="Conferences run on credentials. The wrong person in the wrong session, workshop, or restricted backstage area isn't just embarrassing — it undermines the event's entire value."
        body="From single-day summits to week-long industry conferences, Liinke lets you define exactly who can enter which sessions, exhibition halls, speaker lounges, and press areas — and enforce it at every door without extra staff. Attendees arrive with a single pass that carries their full access profile. Your team gets real-time visibility across every gate."
        bullets={[
          "Session-level access control — limit workshops, keynotes, and roundtables by pass type",
          "Speaker and sponsor accreditation with dedicated lounge and backstage routing",
          "Press and media credentialing with photography zone boundaries",
          "Multi-day passes with per-day or per-session validation logic",
          "Live attendance dashboards for each session room and breakout space",
          "Exhibitor staff badging across booth areas and setup zones",
        ]}
        useCases={[
          "Industry Summits",
          "Multi-Day Conferences",
          "Keynote Addresses",
          "Exhibition Halls",
          "Speaker Green Rooms",
          "Press & Media Days",
        ]}
        mockup={
          <EventMockup
            title="Africa Tech Summit 2026"
            subtitle="Nairobi Convention Centre · 3-day event"
            accent="#0d9488"
            stats={[
              { v: "3,200", l: "Credentialed" },
              { v: "8", l: "Access zones" },
              { v: "14", l: "Session rooms" },
            ]}
            categories={[
              { name: "Delegates & Attendees", count: 2100, color: "#0d9488" },
              { name: "Speakers & Panellists", count: 280, color: "#2a5a8a" },
              { name: "Sponsors & Exhibitors", count: 540, color: "#a07820" },
              { name: "Media & Press", count: 280, color: "#7a4a9e" },
            ]}
          />
        }
      />

      {/* Corporate Events */}
      <IndustrySection
        id="corporate"
        label="Corporate Events"
        headline={
          <>
            Enterprise events deserve
            <br />
            enterprise-grade access.
          </>
        }
        intro="Corporate events carry organizational reputation. Access failures at an AGM or investor meeting aren't just inconvenient — they're a liability."
        body="From board meetings requiring strict attendee verification to product launches with multi-tier media accreditation, corporate event teams need a system that enforces the right access to the right people without any manual intervention on the day. Liinke delivers the security controls and auditability that enterprise legal and compliance teams require."
        bullets={[
          "Investor and analyst accreditation with identity-linked QR passes",
          "Media pool management — control exactly who enters the press area",
          "C-suite and board member priority routing with dedicated gate lanes",
          "Full audit trail of every entry, exit, and access attempt",
          "Role-based staff management across event operations teams",
          "Integration with HR and CRM systems for automatic guest list generation",
        ]}
        useCases={[
          "AGMs",
          "Board Meetings",
          "Investor Days",
          "Product Launches",
          "Leadership Summits",
          "Internal Town Halls",
        ]}
        mockup={
          <EventMockup
            title="Q2 Investor & Analyst Day"
            subtitle="Meridian Holdings · Nairobi"
            accent="#8a4a2a"
            stats={[
              { v: "640", l: "Total attendees" },
              { v: "4", l: "Access zones" },
              { v: "0", l: "Incidents" },
            ]}
            categories={[
              { name: "Investors & Analysts", count: 280, color: "#8a4a2a" },
              { name: "Corporate Staff", count: 180, color: "#0d9488" },
              { name: "Media & Press", count: 120, color: "#4a6a9e" },
              { name: "Executive & Board", count: 60, color: "#a07820" },
            ]}
          />
        }
        flip
      />

      {/* Universities & Graduations */}
      <IndustrySection
        id="universities"
        label="Universities & Graduations"
        headline={
          <>
            Graduation day deserves
            <br />
            to run perfectly.
          </>
        }
        intro="For most families, graduation is a once-in-a-lifetime event. A broken guest list shouldn't be how they remember it."
        body="Universities coordinate thousands of family guests, academic staff, honorary guests, and dignitaries — often across multiple ceremonies on the same day. Liinke gives registry and events teams one system to manage every access credential, every seating zone, and every gate from upload to applause."
        bullets={[
          "Generate family guest passes from graduate enrollment data automatically",
          "Separate zones for graduates, families, faculty, and VIP guests",
          "Multi-ceremony support — run morning and afternoon sessions as separate events",
          "Parent guest quota enforcement per graduate (e.g. 2 passes per student)",
          "Accessibility zone management with priority gate routing",
          "Post-event official headcounts and attendance records",
        ]}
        useCases={[
          "Graduation Ceremonies",
          "Open Days",
          "Alumni Events",
          "Inaugural Lectures",
          "Student Award Nights",
          "Academic Conferences",
        ]}
        mockup={
          <EventMockup
            title="Annual Graduation Ceremony"
            subtitle="University of Nairobi · 2026"
            accent="#2a5a8a"
            stats={[
              { v: "4,200", l: "Total guests" },
              { v: "1,400", l: "Graduates" },
              { v: "99%", l: "Pass validity" },
            ]}
            categories={[
              { name: "Family Guests", count: 2800, color: "#2a5a8a" },
              { name: "Graduates", count: 1400, color: "#0d9488" },
              { name: "Faculty & Staff", count: 420, color: "#7a4a9e" },
              { name: "VIP & Dignitaries", count: 80, color: "#a07820" },
            ]}
          />
        }
      />

      {/* Government & NGO Events */}
      <IndustrySection
        id="governments"
        label="Government & NGO Events"
        headline={
          <>
            When security is
            <br />
            non-negotiable.
          </>
        }
        intro="Government events operate in a different category of access risk. A single unauthorized entry is a security incident. Liinke is built to prevent it."
        body="International summits, state ceremonies, and NGO conferences bring together diplomats, delegations, press corps, and security personnel under one roof — with completely different access requirements for each. Liinke provides the accreditation infrastructure to manage this complexity while maintaining an auditable record that satisfies even the most stringent security protocols."
        bullets={[
          "Diplomatic accreditation with multi-tier zone enforcement (public, delegate, restricted, secure)",
          "Credential pre-vetting workflow with approver sign-off before passes are issued",
          "Escort and accompaniment tracking for restricted zone access",
          "Press pool credentialing with photography zone boundaries",
          "Real-time headcount by zone for security command centers",
          "Emergency roll-call by location in under 60 seconds",
        ]}
        useCases={[
          "State Summits",
          "International Conferences",
          "UN-style Assemblies",
          "State Ceremonies",
          "NGO Annual Meetings",
          "Humanitarian Conferences",
        ]}
        mockup={
          <EventMockup
            title="East Africa Economic Summit 2026"
            subtitle="Kenyatta International Conference Centre"
            accent="#4a3a7a"
            stats={[
              { v: "1,200", l: "Credentialed" },
              { v: "6", l: "Security zones" },
              { v: "100%", l: "Audit coverage" },
            ]}
            categories={[
              {
                name: "Heads of State & Delegates",
                count: 320,
                color: "#4a3a7a",
              },
              { name: "Government Officials", count: 480, color: "#0d9488" },
              { name: "Press & Media", count: 240, color: "#8a4a2a" },
              { name: "Security Personnel", count: 160, color: "#5a5a5a" },
            ]}
          />
        }
        flip
      />

      <IndustriesCTA />
    </>
  );
}

import ProductHero from "./ProductHero";
import ModuleSection from "./ModuleSection";
import GuestManagementMockup from "./mockups/GuestManagementMockup";
import AccessMatrixMockup from "./mockups/AccessMatrixMockup";
import LiveScanningMockup from "./mockups/LiveScanMockup";
import AnalyticsMockup from "./mockups/AnalyticsMockup";
import IntegrationsSection from "./IntegrationsSection";
import PricingSection from "./PricingSection";
import ProductCTA from "./ProductCTA";

export function ProductPage() {
  return (
    <>
      <ProductHero />
      <ModuleSection
        label="01 — Guest Management"
        headline={
          <>
            From spreadsheet to
            <br />
            10,000 passes in minutes
          </>
        }
        body="Upload any Excel or CSV file and Liinke automatically parses, validates, and generates personalized QR passes for every guest. No formatting required. No manual entry. Passes are ready to distribute the moment the upload completes."
        bullets={[
          "Drag-and-drop Excel & CSV import with automatic column mapping",
          "Bulk pass generation — 10,000 passes in under 4 minutes",
          "Per-guest customization: category, zone access, expiry, and metadata",
          "Real-time distribution status per guest across all channels",
          "One-click regeneration for bounced or lost passes",
        ]}
        mockup={<GuestManagementMockup />}
      />
      <ModuleSection
        label="02 — Access Control"
        headline={
          <>
            Define who gets in —<br />
            and where
          </>
        }
        body="Create a granular permission matrix across every attendee role and venue zone. VIPs access the lounge. Media access the press room. Vendors stay in vendor areas. Every gate enforces the rules automatically — no manual policing."
        bullets={[
          "Unlimited attendee role categories with custom naming",
          "Zone-by-zone permission matrix with one-click bulk edits",
          "Gate-level enforcement — every scanner knows every rule",
          "Override capability for on-site supervisors with audit logging",
          "Anti-tailgating detection at high-traffic gates",
        ]}
        mockup={<AccessMatrixMockup />}
        flip
      />
      <ModuleSection
        label="03 — Live Operations"
        headline={
          <>
            Gate-ready.
            <br />
            Even without signal.
          </>
        }
        body="Liinke's scanning app is built offline-first. Gates stay operational through Wi-Fi outages, cellular dead zones, and peak-load congestion. Every scan syncs the moment connectivity returns — no gaps in the attendance record."
        bullets={[
          "Sub-3 second scan validation from any angle or screen brightness",
          "Offline mode with full pass database cached on device",
          "Automatic background sync when connectivity returns",
          "Real-time gate supervisor dashboard on any browser",
          "Instant alert when an unauthorized or duplicate scan is attempted",
        ]}
        mockup={<LiveScanningMockup />}
      />
      <ModuleSection
        label="04 — Analytics & Intelligence"
        headline={
          <>
            Every scan becomes
            <br />
            operational data
          </>
        }
        body="Liinke captures every scan, every gate event, every no-show and turns them into actionable intelligence. Track crowd flow in real time. Generate post-event reports in one click. Compare performance across events over time."
        bullets={[
          "Live dashboard: occupancy, gate throughput, VIP arrivals",
          "Hourly and daily arrival trend charts",
          "Comparative reporting across multiple events",
          "Exportable PDF and CSV reports for stakeholders",
          "Anomaly detection: sudden drops, gate spikes, unauthorized patterns",
        ]}
        mockup={<AnalyticsMockup />}
        flip
      />
      <IntegrationsSection />
      <PricingSection />
      <ProductCTA />
    </>
  );
}

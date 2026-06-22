import React from "react";

export default function SectionLabel({ text }: { text: string }) {
  return (
    <span
      style={{
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontSize: "0.72rem",
        fontWeight: 700,
        color: "#1e9579",
        letterSpacing: "0.1em",
        textTransform: "uppercase",
      }}
    >
      {text}
    </span>
  );
}

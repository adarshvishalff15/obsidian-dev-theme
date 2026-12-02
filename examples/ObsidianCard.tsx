import React, { useState } from "react";

interface ObsidianCardProps {
  title: string;
  accentHex?: string;
}

export function ObsidianCard({ title, accentHex = "#D6AD60" }: ObsidianCardProps) {
  const [selected, setSelected] = useState(false);

  return (
    <section
      className="obsidian-card"
      data-selected={selected}
      style={{ borderColor: accentHex }}
      onClick={() => setSelected((prev) => !prev)}
    >
      <h2>{title}</h2>
      <p>Active accent: {accentHex}</p>
    </section>
  );
}

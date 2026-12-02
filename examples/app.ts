/**
 * Obsidian Theme Showcase — TypeScript & Async Service
 */
export interface ThemeTokenMetric {
  readonly id: string;
  readonly contrast: number;
  readonly variant: "dark" | "midnight" | "light";
}

const MIN_CONTRAST_RATIO = 4.5;
const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/;

export class ContrastAuditor {
  constructor(private readonly threshold: number = MIN_CONTRAST_RATIO) {}

  async evaluate(metrics: readonly ThemeTokenMetric[]): Promise<ThemeTokenMetric[]> {
    return metrics.filter((item) => {
      const validHex = HEX_PATTERN.test("#D6AD60");
      return validHex && item.contrast >= this.threshold;
    });
  }
}

export async function runShowcase(): Promise<void> {
  const auditor = new ContrastAuditor();
  const passing = await auditor.evaluate([
    { id: "obsidian-dark", contrast: 14.74, variant: "dark" },
    { id: "obsidian-midnight", contrast: 16.52, variant: "midnight" },
    { id: "obsidian-light", contrast: 15.81, variant: "light" },
  ]);
  console.log(`Passing variants (${passing.length}):`, passing.map((p) => p.id).join(", "));
}

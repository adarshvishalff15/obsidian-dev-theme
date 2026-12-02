"""Obsidian Theme Showcase — Python Analyzer."""

from dataclasses import dataclass
from typing import Iterable


@dataclass(frozen=True)
class PaletteSample:
    name: str
    background: str
    foreground: str
    ratio: float


def summarize_samples(samples: Iterable[PaletteSample]) -> dict[str, float]:
    """Return contrast summary keyed by theme name."""
    results: dict[str, float] = {}
    for sample in samples:
        if sample.ratio < 4.5:
            raise ValueError(f"Low contrast for {sample.name}: {sample.ratio:.2f}")
        results[sample.name] = round(sample.ratio, 2)
    return results


if __name__ == "__main__":
    data = [
        PaletteSample("Obsidian Dark", "#101013", "#E8E2D7", 14.74),
        PaletteSample("Obsidian Midnight", "#050507", "#ECE7DD", 16.52),
        PaletteSample("Obsidian Light", "#FAF7F1", "#1E1C20", 15.81),
    ]
    print(summarize_samples(data))

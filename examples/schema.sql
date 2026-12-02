-- Obsidian Theme Showcase — SQL Schema
CREATE TABLE theme_variants (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  mode TEXT CHECK (mode IN ('dark', 'light')) NOT NULL,
  min_contrast REAL NOT NULL DEFAULT 4.5
);

INSERT INTO theme_variants (id, display_name, mode, min_contrast)
VALUES
  ('obsidian-dark', 'Obsidian Dark', 'dark', 4.58),
  ('obsidian-midnight', 'Obsidian Midnight', 'dark', 4.58),
  ('obsidian-light', 'Obsidian Light', 'light', 5.38);

SELECT id, display_name, min_contrast
FROM theme_variants
ORDER BY min_contrast DESC;

/**
 * A listing's description is plain text, typed in the admin form as it is, with three light
 * conventions so that longer ones stay readable on the listing page:
 *   - an empty line starts a new paragraph, and a line break inside a paragraph is kept;
 *   - a line that starts with "## " is a sub-heading;
 *   - lines that start with "- " are the items of a list.
 * Nothing else is interpreted: the text is never treated as HTML or Markdown.
 *
 * Returns the blocks in order:
 *   { type: "heading", text } | { type: "list", items: [text] } | { type: "paragraph", lines: [text] }
 */
export function descriptionBlocks(description) {
  const blocks = [];
  for (const chunk of String(description || "").split(/\n\s*\n/)) {
    let current = null;
    for (const raw of chunk.split("\n")) {
      const line = raw.trim();
      if (!line) continue;
      const heading = /^#{2,3}\s+(.+)$/.exec(line);
      const item = /^[-•]\s+(.+)$/.exec(line);
      if (heading) {
        blocks.push({ type: "heading", text: heading[1] });
        current = null;
      } else if (item) {
        if (current?.type !== "list") blocks.push((current = { type: "list", items: [] }));
        current.items.push(item[1]);
      } else {
        if (current?.type !== "paragraph") blocks.push((current = { type: "paragraph", lines: [] }));
        current.lines.push(line);
      }
    }
  }
  return blocks;
}

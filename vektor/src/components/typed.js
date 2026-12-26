/**
 * What a reader wants of a code box on their clipboard: only what is typed. The lines [out] numbers were printed, and of
 * a prompt's box (>>> ... or $ ...) only the typed lines count, without the prompt.
 */
export function typed(text, out = []) {
  const lines = text.split("\n");
  if (out.length) return lines.filter((_, i) => !out.includes(i + 1)).join("\n");
  for (const prompt of [/^\s*>>> /, /^\s*\$ /]) {
    const asked = lines.filter((line) => prompt.test(line));
    if (asked.length) return asked.map((line) => line.replace(prompt, "")).join("\n");
  }
  return text;
}

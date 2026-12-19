// Markdown Cleaner - browser port of main.py (FastAPI version)
// Pure functions are exported for Node testing; Prettier is loaded lazily from CDN.

export const CODEBLOCK_START = "{{{{MDCLEANER_CODEBLOCK_";
export const CODEBLOCK_END = "_SAFE}}}}";

export function extractCodeBlocks(text) {
  const blocks = [];
  text = text.replace(/\n*```\n```\n*/g, "\n\n");
  text = text.replace(/```[^\n]*\n[\s\S]+?```/g, (m) => {
    const idx = blocks.length;
    blocks.push(m);
    return `${CODEBLOCK_START}${idx}${CODEBLOCK_END}`;
  });
  return [text, blocks];
}

export function restoreCodeBlocks(text, blocks) {
  blocks.forEach((block, i) => {
    text = text.split(`${CODEBLOCK_START}${i}${CODEBLOCK_END}`).join(block);
  });
  text = text.replace(/\{\{\{\{MDCLEANER_CODEBLOCK_\d+_SAFE\}\}\}\}?/g, "");
  return text;
}

export function pasteProcess(text) {
  const lines = text.split(/\r\n|\r|\n/);
  if (lines.length && ["```", "§§§"].includes(lines[0].trim())) lines.shift();
  if (lines.length && ["```", "§§§"].includes(lines[lines.length - 1].trim())) lines.pop();
  return lines.join("\n");
}

export function formatMarkdown(text) {
  if (!text) return text;
  const hasTrailingNewline = text.endsWith("\n");
  let frontMatter = "";
  const fm = text.match(/^(---\n[\s\S]*?\n---\n?)/);
  if (fm) { frontMatter = fm[1]; text = text.slice(frontMatter.length); }
  text = text.replace(/(\d)\\\./g, "$1.");
  text = text.replace(/- {2,}/g, "- ");
  text = text.split("§").join("`");
  text = text.replace(/^(---\s*)(#+)/gm, "$1\n$2");
  text = text.replace(/([ \t]*\n){2,}/g, "\n\n");
  if (frontMatter) text = frontMatter + text;
  if (hasTrailingNewline && !text.endsWith("\n")) text += "\n";
  return text;
}

function htmlUnescape(text) {
  // Browser: use textarea decoding. Node fallback: common entities.
  if (typeof document !== "undefined") {
    const ta = document.createElement("textarea");
    ta.innerHTML = text;
    return ta.value;
  }
  const named = { amp:"&", lt:"<", gt:">", quot:'"', apos:"'", nbsp:"\u00a0" };
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-zA-Z]+);/g, (m, n) => named[n] ?? m);
}

export function textCleanup(text) {
  if (!text) return text;
  const extra = {"&ensp;":" ","&emsp;":" ","&thinsp;":" ","&mdash;":"—","&ndash;":"–","&hellip;":"…","&copy;":"©","&reg;":"®","&trade;":"™"};
  for (const [e,c] of Object.entries(extra)) text = text.split(e).join(c);
  text = htmlUnescape(text);

  const platform = {
    "①":"(1)","②":"(2)","③":"(3)","④":"(4)","⑤":"(5)","⑥":"(6)","⑦":"(7)","⑧":"(8)","⑨":"(9)","⑩":"(10)",
    "⑪":"(11)","⑫":"(12)","⑬":"(13)","⑭":"(14)","⑮":"(15)","⑯":"(16)","⑰":"(17)","⑱":"(18)","⑲":"(19)","⑳":"(20)",
    "Ⅰ":"I","Ⅱ":"II","Ⅲ":"III","Ⅳ":"IV","Ⅴ":"V","Ⅵ":"VI","Ⅶ":"VII","Ⅷ":"VIII","Ⅸ":"IX","Ⅹ":"X",
    "ⅰ":"i","ⅱ":"ii","ⅲ":"iii","ⅳ":"iv","ⅴ":"v",
    "㎡":"m2","㎥":"m3","㎞":"km","㎝":"cm","㎜":"mm","㎏":"kg","㎎":"mg","㎈":"cal","℃":"°C","℉":"°F",
    "㍾":"明治","㍽":"大正","㍼":"昭和","㍻":"平成","㋿":"令和",
    "㈱":"(株)","㈲":"(有)","㈳":"(社)","㈶":"(財)","㈻":"(学)",
    "→":"->","←":"<-","↑":"^","↓":"v","⇒":"=>","⇐":"<=","⇔":"<=>",
    "≠":"!=","≦":"<=","≧":">=","∞":"無限大","¥":"yen","€":"euro"
  };
  for (const [s,d] of Object.entries(platform)) text = text.split(s).join(d);

  text = text.replace(/[\u200B\u200C\u200D\uFEFF\u00AD\u00A0\u202F\u2007\u2060\u180E]/g, "");
  text = text.replace(/[Ａ-Ｚａ-ｚ０-９]/g, (m) => String.fromCharCode(m.charCodeAt(0) - 0xFEE0));
  const full = {"！":"!","？":"?","（":"(","）":")","［":"[","］":"]","｛":"{","｝":"}","：":":","；":";","，":",","．":"."};
  for (const [s,d] of Object.entries(full)) text = text.split(s).join(d);
  text = text.replace(/[‐‑‒–—―]/g, "-");
  text = text.replace(/[\u2018\u2019\u201a]/g, "'");
  text = text.replace(/[\u201c\u201d\u201e]/g, '"');
  text = text.replace(/(\r\n|\r|\n){3,}/g, "\n\n");
  text = text.replace(/ {2,}/g, " ");
  text = text.split("　").join("").split("\t").join(" ");

  const lines = text.split(/\r\n|\r|\n/);
  const cleaned = [];
  let prev = "";
  for (const line of lines) {
    const stripped = line.trim();
    if (stripped.startsWith("`") || stripped.startsWith(CODEBLOCK_START) || stripped !== prev || !stripped) {
      cleaned.push(stripped);
      if (stripped && !stripped.startsWith("`") && !stripped.startsWith(CODEBLOCK_START)) prev = stripped;
    }
  }
  text = cleaned.join("\n");
  text = text.replace(/^\n+|\n+$/g, "");
  text = text.replace(/(https?:\/\/[^\s]*?)\s+([^\s]*)/g, (m, p1, p2) =>
    /^[a-zA-Z0-9\-._~:/?#[\]@!$&'()*+,;=%]+$/.test(p2) ? p1 + p2 : m);
  text = text.replace(/\\\*\\\*/g, "**");
  text = text.replace(/([^\s\n])\*\*/g, "$1 **");
  text = text.replace(/\*\*([^\s\n])/g, "** $1");
  text = text.replace(/\*\*\s+(.*?)\s+\*\*/g, "**$1**");
  return text;
}

// Prettier standalone via CDN; replaces prettier CLI + markdownlint --fix + mdformat.
let prettierPromise = null;
async function loadPrettier() {
  if (!prettierPromise) {
    prettierPromise = (async () => {
      const [prettier, markdown] = await Promise.all([
        import("https://esm.sh/prettier@3/standalone"),
        import("https://esm.sh/prettier@3/plugins/markdown"),
      ]);
      return { prettier: prettier.default ?? prettier, plugins: [markdown.default ?? markdown] };
    })();
  }
  return prettierPromise;
}

export async function applyPrettier(text) {
  if (!text.trim()) return text;
  try {
    const { prettier, plugins } = await loadPrettier();
    return await prettier.format(text, {
      parser: "markdown",
      plugins,
      proseWrap: "preserve", // mdformat wrap=keep 相当
    });
  } catch (e) {
    console.warn("Prettier unavailable, skipping format step:", e);
    return text; // graceful fallback
  }
}

// Full pipeline: Paste → Extract → Format → Prettier → Restore → Cleanup
export async function cleanMarkdown(rawText, { usePrettier = true } = {}) {
  let text = pasteProcess(rawText);
  const [extracted, codeBlocks] = extractCodeBlocks(text);
  text = formatMarkdown(extracted);
  if (usePrettier) text = await applyPrettier(text);
  text = restoreCodeBlocks(text, codeBlocks);
  text = textCleanup(text);
  return text;
}

export type Snippet =
  | {
      id: string;
      kind: "text";
      label: string;
      originalInner: string;
      text: string;
    }
  | {
      id: string;
      kind: "image";
      label: string;
      originalTag: string;
      src: string;
      alt: string;
    }
  | {
      id: string;
      kind: "button";
      label: string;
      originalInner: string;
      originalHref: string;
      text: string;
      href: string;
    };

function strip(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&rarr;/g, "→")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&ldquo;/g, "“")
    .replace(/&rdquo;/g, "”")
    .replace(/&rsquo;/g, "’")
    .replace(/&minus;/g, "−")
    .replace(/&plusmn;/g, "±")
    .replace(/&middot;/g, "·")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function attr(tag: string, name: string): string {
  const dq = tag.match(new RegExp(`${name}="([^"]*)"`));
  if (dq) return dq[1];
  const sq = tag.match(new RegExp(`${name}='([^']*)'`));
  return sq ? sq[1] : "";
}

function classOf(attrs: string): string {
  return attr(`x ${attrs}`, "class");
}

function hasClass(cls: string, name: string): boolean {
  return new RegExp(`(?:^|\\s)${name}(?:\\s|$)`).test(cls);
}

function hasAnyClass(cls: string, names: string[]): boolean {
  return names.some((n) => hasClass(cls, n));
}

/** Drop SVG diagrams. Team / case / solution blocks are edited in the panels on those pages. */
function maskNoise(html: string): string {
  return html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
    .replace(/<div class="cases-index">[\s\S]*?<\/div>(?=\s*<\/div>\s*<\/section>)/gi, " ")
    .replace(/<article class="case" id="case-\d+"[\s\S]*?<\/article>/gi, " ")
    .replace(/<article class="panel sol-card[\s\S]*?<\/article>/gi, " ")
    .replace(/<ul class="about-team__grid">[\s\S]*?<\/ul>/gi, " ");
}

function replaceableInner(inner: string, text: string): string {
  if (inner.includes(text)) return text;
  return inner;
}

function pLabel(cls: string, n: Record<string, number>): string {
  const bump = (key: string, label: string) => {
    n[key] = (n[key] || 0) + 1;
    return n[key] === 1 ? label : `${label} ${n[key]}`;
  };
  if (hasClass(cls, "lead")) return bump("lead", "Intro text");
  if (hasClass(cls, "body")) return bump("body", "Paragraph");
  if (hasClass(cls, "fig__note")) return bump("note", "Caption");
  if (hasClass(cls, "h4")) return bump("h4", "Card heading");
  if (hasClass(cls, "result__v")) return bump("result", "Result");
  if (hasClass(cls, "result__cap")) return bump("resultcap", "Result note");
  if (hasClass(cls, "sol-card__tag")) return bump("tag", "Tagline");
  if (hasClass(cls, "cases-card__metric")) return bump("cmetric", "Case result");
  if (hasClass(cls, "cases-card__cap")) return bump("ccap", "Case caption");
  if (hasClass(cls, "cases-card__note")) return bump("cnote", "Case note");
  if (hasClass(cls, "cases-card__status")) return bump("cstatus", "Case status");
  if (hasClass(cls, "disclose")) return bump("quote", "Quote");
  if (hasClass(cls, "metric__l")) return bump("mlabel", "Metric label");
  if (hasClass(cls, "metric__v")) return bump("mval", "Metric");
  if (hasClass(cls, "tr-label")) return bump("label", "Section label");
  if (hasClass(cls, "eyebrow")) return bump("eye", "Eyebrow");
  if (hasClass(cls, "note")) return bump("note2", "Note");
  if (hasClass(cls, "meta")) return bump("meta", "Note");
  if (hasClass(cls, "case__tag")) return bump("ctag", "Case tag");
  if (hasClass(cls, "app__finding")) return bump("find", "Finding");
  if (hasClass(cls, "app__q")) return bump("q", "Prompt");
  if (hasClass(cls, "aic-hero__status")) return bump("status", "Status line");
  if (hasClass(cls, "rec__act")) return bump("rec", "Recommendation");
  if (hasClass(cls, "scen__title")) return bump("scen", "Scenario");
  if (hasClass(cls, "scen__tag")) return bump("sctag", "Scenario tag");
  n.txt = (n.txt || 0) + 1;
  return n.txt === 1 ? "Text" : `Text ${n.txt}`;
}

const SKIP_CLASS = [
  "vh",
  "about-cap__ico",
  "arw",
  "row__idx",
  "tabs__ico",
  "sol-sim__tick",
  "seg__long",
];

const SPAN_CLASS = [
  "tabs__lbl",
  "vstage__name",
  "vstage__u",
  "app__val",
  "app__vall",
  "app__crumb",
  "app__stamp",
  "rec__d",
  "rec__dl",
  "scen__title",
  "scen__tag",
  "scen__v",
  "scen__k",
  "cases-card__badge",
  "cases-card__status",
  "about-team__name",
  "about-team__role",
];

export function extractSnippets(html: string): Snippet[] {
  const source = maskNoise(html);
  const out: Snippet[] = [];
  const n: Record<string, number> = {};
  const seen = new Set<string>();

  const push = (s: Snippet) => {
    const key =
      s.kind === "image"
        ? `img:${s.originalTag}`
        : `${s.kind}:${s.originalInner}:${s.kind === "button" ? s.href : s.text}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(s);
  };

  const tokenRe =
    /<(h[1-4])\b[^>]*>([\s\S]*?)<\/\1>|<p\b([^>]*)>([\s\S]*?)<\/p>|<img\b([^>]*)\/?>|<a\b([^>]*)>([\s\S]*?)<\/a>|<(dt|dd)\b[^>]*>([\s\S]*?)<\/\8>|<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>|<span\b([^>]*)>([\s\S]*?)<\/span>|<button\b([^>]*)>([\s\S]*?)<\/button>/gi;

  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(source))) {
    if (m[1]) {
      const text = strip(m[2]);
      if (!text || text.length < 2) continue;
      n.h = (n.h || 0) + 1;
      const tag = m[1].toLowerCase();
      push({
        id: `h-${n.h}`,
        kind: "text",
        label:
          tag === "h1"
            ? n.h === 1
              ? "Main heading"
              : `Main heading ${n.h}`
            : `Heading ${n.h}`,
        originalInner: m[2],
        text,
      });
      continue;
    }

    if (m[4] != null) {
      const cls = classOf(m[3] || "");
      if (hasAnyClass(cls, SKIP_CLASS)) continue;
      if (/<(a|button|img|svg|input|textarea)\b/i.test(m[4])) continue;
      const text = strip(m[4]);
      if (!text || text.length < 2) continue;
      push({
        id: `p-${out.length + 1}`,
        kind: "text",
        label: pLabel(cls, n),
        originalInner: m[4],
        text,
      });
      continue;
    }

    if (m[5] != null) {
      const tag = m[0];
      const src = attr(tag, "src");
      if (!src || src.includes("logo/trooba")) continue;
      n.img = (n.img || 0) + 1;
      push({
        id: `img-${n.img}`,
        kind: "image",
        label: n.img === 1 ? "Image" : `Image ${n.img}`,
        originalTag: tag,
        src,
        alt: attr(tag, "alt"),
      });
      continue;
    }

    if (m[7] != null) {
      const cls = classOf(m[6] || "");
      if (
        !hasClass(cls, "btn") &&
        !hasClass(cls, "link") &&
        !hasClass(cls, "textlink") &&
        !hasClass(cls, "cases-card")
      ) {
        continue;
      }
      if (hasClass(cls, "cases-card")) continue;
      const text = strip(m[7]);
      if (!text) continue;
      n.btn = (n.btn || 0) + 1;
      const isLink = hasClass(cls, "link") && !hasClass(cls, "btn");
      push({
        id: `btn-${n.btn}`,
        kind: "button",
        label: isLink
          ? n.btn === 1
            ? "Text link"
            : `Text link ${n.btn}`
          : n.btn === 1
            ? "Button"
            : `Button ${n.btn}`,
        originalInner: m[7],
        originalHref: attr(`a ${m[6]}`, "href"),
        text,
        href: attr(`a ${m[6]}`, "href"),
      });
      continue;
    }

    if (m[8]) {
      const text = strip(m[9] || "");
      if (!text || text.length < 2) continue;
      const isDt = m[8].toLowerCase() === "dt";
      n.fact = (n.fact || 0) + 1;
      push({
        id: `fact-${n.fact}`,
        kind: "text",
        label: isDt ? "Fact heading" : "Fact text",
        originalInner: m[9],
        text,
      });
      continue;
    }

    if (m[10] != null && m[0].toLowerCase().startsWith("<figcaption")) {
      const text = strip(m[10]);
      if (!text || text.length < 2) continue;
      n.cap = (n.cap || 0) + 1;
      push({
        id: `cap-${n.cap}`,
        kind: "text",
        label: n.cap === 1 ? "Caption" : `Caption ${n.cap}`,
        originalInner: m[10],
        text,
      });
      continue;
    }

    if (m[12] != null && m[0].toLowerCase().startsWith("<span")) {
      const cls = classOf(m[11] || "");
      if (hasAnyClass(cls, SKIP_CLASS)) continue;
      if (!hasAnyClass(cls, SPAN_CLASS)) continue;
      const text = strip(m[12]);
      if (!text || text.length < 1) continue;
      n.sp = (n.sp || 0) + 1;
      push({
        id: `sp-${n.sp}`,
        kind: "text",
        label: hasClass(cls, "tabs__lbl")
          ? "Tab"
          : hasClass(cls, "vstage__name")
            ? "Step name"
            : pLabel(cls, n),
        originalInner: m[12],
        text,
      });
      continue;
    }

    if (m[14] != null && m[0].toLowerCase().startsWith("<button")) {
      if (/<svg\b/i.test(m[14])) continue;
      const text = strip(m[14]);
      if (!text || text.length < 2) continue;
      n.btu = (n.btu || 0) + 1;
      push({
        id: `btu-${n.btu}`,
        kind: "text",
        label: n.btu === 1 ? "Toggle" : `Toggle ${n.btu}`,
        originalInner: m[14],
        text,
      });
    }
  }

  const liRe = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
  while ((m = liRe.exec(source))) {
    const inner = m[1];
    if (/<(h[1-4]|p|dt|dd|article|ul|ol)\b/i.test(inner)) continue;
    const innerNoSvg = inner.replace(/<svg[\s\S]*?<\/svg>/gi, " ");
    const text = strip(innerNoSvg);
    if (!text || text.length < 3 || /^\d+$/.test(text)) continue;
    n.li = (n.li || 0) + 1;
    push({
      id: `li-${n.li}`,
      kind: "text",
      label: n.li === 1 ? "List item" : `List item ${n.li}`,
      originalInner: replaceableInner(innerNoSvg, text),
      text,
    });
  }

  const valRe =
    /<div class="[^"]*(?:metric__v|app__val|rec__d)[^"]*"[^>]*>([\s\S]*?)<\/div>/gi;
  while ((m = valRe.exec(source))) {
    if (/<(div|p|ul|svg|img)\b/i.test(m[1])) continue;
    const text = strip(m[1]);
    if (!text) continue;
    n.dv = (n.dv || 0) + 1;
    push({
      id: `dv-${n.dv}`,
      kind: "text",
      label: "Value",
      originalInner: m[1],
      text,
    });
  }

  if (/\bclass="[^"]*\bfounder\b/.test(html)) {
    extractFounderSnippets(source, push, n);
  }

  return out;
}

function extractFounderSnippets(
  source: string,
  push: (s: Snippet) => void,
  n: Record<string, number>,
) {
  const bump = (key: string, label: string) => {
    n[key] = (n[key] || 0) + 1;
    return n[key] === 1 ? label : `${label} ${n[key]}`;
  };

  const markRe = /<(strong|b|small|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let m: RegExpExecArray | null;
  while ((m = markRe.exec(source))) {
    const inner = m[2];
    if (/<(strong|b|small|blockquote|div|p|h[1-4])\b/i.test(inner)) continue;
    const text = strip(inner);
    if (!text || text.length < 2) continue;
    const tag = m[1].toLowerCase();
    push({
      id: `fx-${(n.fx = (n.fx || 0) + 1)}`,
      kind: "text",
      label:
        tag === "blockquote"
          ? bump("quote", "Quote")
          : tag === "small"
            ? bump("small", "Detail")
            : bump("em", "Highlight"),
      originalInner: inner,
      text,
    });
  }

  const textRe =
    /<div class="(?:identity|stat|chips|row(?: hot)?|bar-label|signature|credential|crumb)"[^>]*>([\s\S]*?)<\/div>/gi;
  while ((m = textRe.exec(source))) {
    const block = m[0];
    const inner = m[1] || "";
    if (/class="identity"/.test(block) || /class="stat"/.test(block) || /class="chips"/.test(block) || /class="row(?:\s|")/.test(block) || /class="bar-label"/.test(block) || /class="signature"/.test(block)) {
      const spanRe = /<span\b[^>]*>([\s\S]*?)<\/span>/gi;
      let sm: RegExpExecArray | null;
      while ((sm = spanRe.exec(inner))) {
        const text = strip(sm[1]);
        if (!text || text.length < 2) continue;
        push({
          id: `fs-${n.fs = (n.fs || 0) + 1}`,
          kind: "text",
          label: bump("fspan", "Label"),
          originalInner: sm[1],
          text,
        });
      }
      continue;
    }

    if (/class="credential"/.test(block)) {
      const lead = inner.replace(/<br\s*\/?>[\s\S]*$/i, "");
      const text = strip(lead);
      if (text && text.length >= 2) {
        push({
          id: `fc-${n.fc = (n.fc || 0) + 1}`,
          kind: "text",
          label: bump("cred", "Credential"),
          originalInner: lead,
          text,
        });
      }
      continue;
    }

    if (/class="crumb"/.test(block)) {
      const link = inner.match(/<a\b([^>]*)>([\s\S]*?)<\/a>/i);
      if (link) {
        const text = strip(link[2]);
        if (text) {
          push({
            id: `fcrumb-${n.fcrumb = (n.fcrumb || 0) + 1}`,
            kind: "button",
            label: "Breadcrumb link",
            originalInner: link[2],
            originalHref: attr(`a ${link[1]}`, "href"),
            text,
            href: attr(`a ${link[1]}`, "href"),
          });
        }
      }
      const rest = strip(inner.replace(/<a\b[^>]*>[\s\S]*?<\/a>/i, ""));
      if (rest) {
        const raw = inner.replace(/<a\b[^>]*>[\s\S]*?<\/a>/i, "");
        push({
          id: `fcrumbt-${n.fcrumbt = (n.fcrumbt || 0) + 1}`,
          kind: "text",
          label: "Breadcrumb",
          originalInner: raw,
          text: rest,
        });
      }
    }
  }

  const steps = source.match(/<div class="steps"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/i)
    || source.match(/<div class="steps"[^>]*>([\s\S]*?)<\/div>/i);
  if (steps) {
    const stepRe = /<div\b[^>]*>([\s\S]*?)<\/div>/gi;
    let sm: RegExpExecArray | null;
    while ((sm = stepRe.exec(steps[1]))) {
      const body = sm[1].replace(/<b\b[^>]*>[\s\S]*?<\/b>/i, "");
      const text = strip(body);
      if (!text || text.length < 2) continue;
      push({
        id: `fst-${(n.fst = (n.fst || 0) + 1)}`,
        kind: "text",
        label: bump("step", "Step"),
        originalInner: body,
        text,
      });
    }
  }

  const bigRe = /<div class="big"[^>]*>([\s\S]*?)<\/div>/gi;
  while ((m = bigRe.exec(source))) {
    const em = m[1].match(/<em\b[^>]*>([\s\S]*?)<\/em>/i);
    if (em) {
      const text = strip(em[1]);
      if (text) {
        push({
          id: `fbig-${n.fbig = (n.fbig || 0) + 1}`,
          kind: "text",
          label: "Result highlight",
          originalInner: em[1],
          text,
        });
      }
    }
    const lead = strip(m[1].replace(/<em\b[^>]*>[\s\S]*?<\/em>/i, " "));
    if (lead) {
      const raw = m[1].replace(/<em\b[^>]*>[\s\S]*?<\/em>/i, "");
      push({
        id: `fbigl-${n.fbigl = (n.fbigl || 0) + 1}`,
        kind: "text",
        label: "Result",
        originalInner: raw,
        text: lead,
      });
    }
  }

  const numRe = /<b class="n"[^>]*>([\s\S]*?)<\/b>/gi;
  while ((m = numRe.exec(source))) {
    const text = strip(m[1]);
    if (!text) continue;
    push({
      id: `fn-${n.fn = (n.fn || 0) + 1}`,
      kind: "text",
      label: bump("cardn", "Card value"),
      originalInner: m[1],
      text,
    });
  }
}

export function applySnippets(html: string, snippets: Snippet[]): string {
  let next = html;
  for (const s of snippets) {
    if (s.kind === "text") {
      const current = strip(s.originalInner);
      if (s.text === current) continue;
      next = next.replace(s.originalInner, escapeText(s.text));
    } else if (s.kind === "image") {
      const src = attr(s.originalTag, "src");
      const alt = attr(s.originalTag, "alt");
      if (s.src === src && s.alt === alt) continue;
      let tag = s.originalTag;
      tag = tag.replace(/src="[^"]*"/, `src="${s.src.replace(/"/g, "&quot;")}"`);
      if (/alt="/.test(tag)) {
        tag = tag.replace(/alt="[^"]*"/, `alt="${s.alt.replace(/"/g, "&quot;")}"`);
      } else {
        tag = tag.replace(/<img/, `<img alt="${s.alt.replace(/"/g, "&quot;")}"`);
      }
      next = next.replace(s.originalTag, tag);
    } else if (s.kind === "button") {
      const current = strip(s.originalInner);
      if (s.text !== current) {
        next = next.replace(s.originalInner, escapeText(s.text));
      }
      if (s.href && s.href !== s.originalHref && s.originalHref) {
        next = next.replace(
          `href="${s.originalHref}"`,
          `href="${s.href.replace(/"/g, "&quot;")}"`,
        );
      }
    }
  }
  return next;
}

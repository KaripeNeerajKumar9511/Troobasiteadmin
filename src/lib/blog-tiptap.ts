import { Node, mergeAttributes } from "@tiptap/core";
import Image from "@tiptap/extension-image";
import Paragraph from "@tiptap/extension-paragraph";
import Placeholder from "@tiptap/extension-placeholder";
import { TableKit } from "@tiptap/extension-table";
import StarterKit from "@tiptap/starter-kit";

/** Generic <div> so callouts, cards, CTAs, and diagrams round-trip. */
export const AnyDiv = Node.create({
  name: "anyDiv",
  group: "block",
  content: "block*",
  defining: true,
  addAttributes() {
    return {
      class: {
        default: null,
        parseHTML: (el) => el.getAttribute("class"),
        renderHTML: (attrs) => (attrs.class ? { class: attrs.class } : {}),
      },
      id: {
        default: null,
        parseHTML: (el) => el.getAttribute("id"),
        renderHTML: (attrs) => (attrs.id ? { id: attrs.id } : {}),
      },
      style: {
        default: null,
        parseHTML: (el) => el.getAttribute("style"),
        renderHTML: (attrs) => (attrs.style ? { style: attrs.style } : {}),
      },
    };
  },
  parseHTML() {
    return [{ tag: "div" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes), 0];
  },
});

/** Keep inline SVGs when opening existing articles. */
export const SvgAtom = Node.create({
  name: "svgAtom",
  group: "block",
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      html: { default: "" },
    };
  },
  parseHTML() {
    return [
      {
        tag: "svg",
        getAttrs: (el) => ({ html: (el as HTMLElement).outerHTML }),
      },
    ];
  },
  renderHTML({ node }) {
    if (typeof document === "undefined") {
      return ["div", { "data-svg": "1" }];
    }
    const wrap = document.createElement("div");
    wrap.innerHTML = node.attrs.html || "";
    const svg = wrap.firstElementChild;
    return (svg as HTMLElement) || ["div", { "data-svg": "1" }];
  },
  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement("div");
      dom.className = "blog-editor-svg";
      dom.contentEditable = "false";
      dom.innerHTML = node.attrs.html || "";
      return { dom };
    };
  },
});

export const FaqBlock = Node.create({
  name: "faqBlock",
  group: "block",
  content: "faqSummary block+",
  defining: true,
  parseHTML() {
    return [{ tag: "details.blog-faq" }, { tag: "details" }];
  },
  renderHTML() {
    return ["details", { class: "blog-faq" }, 0];
  },
});

export const FaqSummary = Node.create({
  name: "faqSummary",
  content: "inline*",
  defining: true,
  parseHTML() {
    return [{ tag: "summary" }];
  },
  renderHTML() {
    return ["summary", 0];
  },
});

export const StyledParagraph = Paragraph.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      class: {
        default: null,
        parseHTML: (el) => el.getAttribute("class"),
        renderHTML: (attrs) => (attrs.class ? { class: attrs.class } : {}),
      },
    };
  },
});

export const blogEditorExtensions = [
  StarterKit.configure({
    heading: { levels: [2, 3, 5] },
    paragraph: false,
    trailingNode: false,
    link: {
      openOnClick: false,
      autolink: true,
      HTMLAttributes: { rel: "noopener noreferrer" },
    },
  }),
  StyledParagraph,
  Image.configure({
    inline: false,
    allowBase64: false,
  }),
  TableKit.configure({
    table: {
      resizable: false,
      HTMLAttributes: { class: "tbl blog-table" },
    },
  }),
  Placeholder.configure({
    placeholder: "Write the article here. Use the toolbar for headings, tables, cards, and images.",
  }),
  AnyDiv,
  SvgAtom,
  FaqBlock,
  FaqSummary,
];

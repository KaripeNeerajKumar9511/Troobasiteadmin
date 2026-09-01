"use client";

import { uploadImage } from "@/components/ImageField";
import { blogEditorExtensions } from "@/lib/blog-tiptap";
import { EditorContent, useEditor } from "@tiptap/react";
import { useRef, useState, type ReactNode } from "react";

const CARDS: { label: string; html: string }[] = [
  {
    label: "Callout",
    html: `<div class="blog-callout"><p>Write the key point here.</p></div>`,
  },
  {
    label: "2 cards",
    html: `<div class="blog-icons"><div class="blog-icon"><h5>First point</h5><p>Short explanation.</p></div><div class="blog-icon"><h5>Second point</h5><p>Short explanation.</p></div></div>`,
  },
  {
    label: "Formula",
    html: `<div class="blog-formula"><p>WIP = Throughput × Lead Time</p></div>`,
  },
  {
    label: "Note",
    html: `<p class="blog-note">The following numbers are illustrative.</p>`,
  },
  {
    label: "FAQ",
    html: `<details class="blog-faq"><summary>Question</summary><p>Answer</p></details>`,
  },
  {
    label: "CTA",
    html: `<div class="blog-midcta"><p>See this modelled for your plant.</p><p><a href="/flow-analysis">Request a Flow Analysis</a></p></div>`,
  },
  {
    label: "Result",
    html: `<div class="blog-result"><div class="txt"><p>MEASURED RESULT</p><p>Describe what changed.</p></div></div>`,
  },
];

function BarBtn({
  onClick,
  active,
  disabled,
  children,
  title,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children: ReactNode;
  title?: string;
}) {
  return (
    <button
      type="button"
      className={`blog-editor__btn${active ? " is-on" : ""}`}
      onClick={onClick}
      disabled={disabled}
      title={title}
    >
      {children}
    </button>
  );
}

export function BlogBodyEditor({
  html,
  onChange,
}: {
  html: string;
  onChange: (html: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [showHtml, setShowHtml] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: blogEditorExtensions,
    content: html || "<p></p>",
    editorProps: {
      attributes: {
        class: "blog-editor__canvas",
      },
    },
    onUpdate: ({ editor: next }) => {
      onChange(next.getHTML());
    },
  });

  if (!editor) {
    return <p className="muted">Loading editor…</p>;
  }

  const setLink = () => {
    const previous = editor.getAttributes("link").href as string | undefined;
    const href = window.prompt("Link URL", previous || "https://");
    if (href === null) return;
    if (!href.trim()) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: href.trim() }).run();
  };

  const pickImage = () => fileRef.current?.click();

  return (
    <div className="blog-editor">
      <div className="blog-editor__bar" role="toolbar" aria-label="Article formatting">
        <div className="blog-editor__group">
          <BarBtn title="Undo" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>
            Undo
          </BarBtn>
          <BarBtn title="Redo" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>
            Redo
          </BarBtn>
        </div>
        <div className="blog-editor__group">
          <BarBtn title="Heading" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
            Heading
          </BarBtn>
          <BarBtn title="Subheading" active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
            Subheading
          </BarBtn>
          <BarBtn title="Paragraph" active={editor.isActive("paragraph") && !editor.isActive("heading")} onClick={() => editor.chain().focus().setParagraph().run()}>
            Text
          </BarBtn>
        </div>
        <div className="blog-editor__group">
          <BarBtn title="Bold" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}>
            Bold
          </BarBtn>
          <BarBtn title="Italic" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}>
            Italic
          </BarBtn>
          <BarBtn title="Underline" active={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()}>
            Underline
          </BarBtn>
        </div>
        <div className="blog-editor__group">
          <BarBtn title="Bullet list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>
            List
          </BarBtn>
          <BarBtn title="Numbered list" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
            Numbers
          </BarBtn>
          <BarBtn title="Link" active={editor.isActive("link")} onClick={setLink}>
            Link
          </BarBtn>
          <BarBtn title="Upload image" disabled={busy} onClick={pickImage}>
            {busy ? "Uploading…" : "Image"}
          </BarBtn>
        </div>
        <div className="blog-editor__group">
          <BarBtn
            title="Insert table"
            onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
          >
            Table
          </BarBtn>
          <BarBtn title="Add row" onClick={() => editor.chain().focus().addRowAfter().run()}>
            + Row
          </BarBtn>
          <BarBtn title="Add column" onClick={() => editor.chain().focus().addColumnAfter().run()}>
            + Col
          </BarBtn>
          <BarBtn title="Delete table" onClick={() => editor.chain().focus().deleteTable().run()}>
            Del table
          </BarBtn>
        </div>
        <div className="blog-editor__group">
          {CARDS.map((item) => (
            <BarBtn
              key={item.label}
              title={`Insert ${item.label}`}
              onClick={() => editor.chain().focus().insertContent(item.html).run()}
            >
              {item.label}
            </BarBtn>
          ))}
        </div>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setBusy(true);
          try {
            const asset = await uploadImage(file);
            editor
              .chain()
              .focus()
              .setImage({ src: asset.url, alt: asset.alt || "" })
              .run();
          } finally {
            setBusy(false);
          }
        }}
      />
      <p className="muted" style={{ margin: "0 0 8px" }}>
        Click in the page and type. Use the toolbar for headings, tables, images, and cards. Existing
        diagrams stay in place.
      </p>
      <EditorContent editor={editor} />
      <details
        className="blog-editor__html"
        open={showHtml}
        onToggle={(e) => setShowHtml((e.target as HTMLDetailsElement).open)}
      >
        <summary>HTML source (advanced)</summary>
        <textarea
          className="code"
          value={html}
          onChange={(e) => {
            onChange(e.target.value);
            editor.commands.setContent(e.target.value || "<p></p>", { emitUpdate: false });
          }}
        />
      </details>
    </div>
  );
}

"use client";

import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import { useRef, useState, type ReactNode } from "react";
import { uploadImage } from "./upload";

function ToolbarButton({ active, onClick, children, label }: { active?: boolean; onClick: () => void; children: ReactNode; label: string }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      aria-pressed={active}
      title={label}
      className={`rounded-[2px_10px_2px_10px] px-2.5 py-1.5 text-[0.82rem] font-semibold transition-colors ${
        active ? "bg-forest-800 text-paper" : "text-forest-900 hover:bg-sage-100"
      }`}
    >
      {children}
    </button>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      ul: e.isActive("bulletList"),
      ol: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  const setLink = () => {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Адрес на линка (https://...). Оставете празно, за да премахнете линка.", previous ?? "https://");
    if (url === null) return;
    if (!url.trim() || url.trim() === "https://") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadImage(file);
      const alt = window.prompt("Кратко описание на снимката (за незрящи читатели и за Google):", "") ?? "";
      editor.chain().focus().setImage({ src: url, alt }).run();
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Качването не успя.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="sticky top-0 z-10 flex flex-wrap gap-1 border-b border-forest-900/10 bg-paper/95 p-2 backdrop-blur">
      <ToolbarButton label="Голямо заглавие" active={state.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
        Заглавие
      </ToolbarButton>
      <ToolbarButton label="Подзаглавие" active={state.h3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
        Подзаглавие
      </ToolbarButton>
      <span className="mx-1 w-px self-stretch bg-forest-900/10" aria-hidden="true" />
      <ToolbarButton label="Удебелен" active={state.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
        <strong>Б</strong>
      </ToolbarButton>
      <ToolbarButton label="Курсив" active={state.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <em>К</em>
      </ToolbarButton>
      <ToolbarButton label="Списък" active={state.ul} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        Списък
      </ToolbarButton>
      <ToolbarButton label="Номериран списък" active={state.ol} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        Номериран
      </ToolbarButton>
      <ToolbarButton label="Цитат" active={state.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
        Цитат
      </ToolbarButton>
      <ToolbarButton label="Линк" active={state.link} onClick={setLink}>
        Линк
      </ToolbarButton>
      <ToolbarButton label="Снимка" onClick={() => fileRef.current?.click()}>
        {busy ? "Качване" : "Снимка"}
      </ToolbarButton>
      <ToolbarButton label="Разделител" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
        Разделител
      </ToolbarButton>
      <span className="mx-1 w-px self-stretch bg-forest-900/10" aria-hidden="true" />
      <ToolbarButton label="Отмени" onClick={() => state.canUndo && editor.chain().focus().undo().run()}>
        Отмени
      </ToolbarButton>
      <ToolbarButton label="Повтори" onClick={() => state.canRedo && editor.chain().focus().redo().run()}>
        Повтори
      </ToolbarButton>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
    </div>
  );
}

export function RichEditor({ value, onChange, placeholder, label }: { value: string; onChange: (html: string) => void; placeholder: string; label: string }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image.configure({ inline: false }),
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "prose-leaf min-h-[26rem] px-5 py-6 focus:outline-none sm:px-8",
        "aria-label": label,
        role: "textbox",
        "aria-multiline": "true",
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
  });

  return (
    <div className="overflow-hidden rounded-[3px_22px_3px_22px] bg-paper ring-1 ring-forest-900/15 focus-within:ring-moss-500">
      {editor ? <Toolbar editor={editor} /> : <div className="h-[3.1rem] border-b border-forest-900/10" />}
      <EditorContent editor={editor} />
    </div>
  );
}

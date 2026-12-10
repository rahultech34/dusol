"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Image as ImageIcon,
  Video as VideoIcon,
  Code,
  Eye,
  FileText,
  Columns2,
  Minus,
  RemoveFormatting,
  Undo2,
  Redo2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Table as TableIcon,
  Unlink,
  X,
  Edit2,
  Palette,
  ArrowUpDown,
  FolderOpen,
  UploadCloud,
  PlayCircle,
  Pilcrow,
} from "lucide-react";
import { MediaLibraryModal, ALLOWED_IMAGE_ACCEPT, validateImageFile } from "./MediaLibraryModal";
import { sanitizePublicHtml, sanitizeSafeUrl } from "@/lib/sanitize";
import {
  ALLOWED_VIDEO_ACCEPT,
  inferVideoMimeType,
  toYouTubeEmbedUrl,
  validateVideoFile,
} from "@/lib/blog-media";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeightClass?: string;
}

// Cleans messy clipboard HTML from Microsoft Word, Google Docs, Excel, or web pastes
function cleanPastedHtml(html: string): string {
  if (!html) return "";
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    const removeElements = doc.querySelectorAll("script, style, meta, link, xml");
    removeElements.forEach((el) => el.remove());

    const colgroups = doc.querySelectorAll("colgroup, col");
    colgroups.forEach((el) => el.remove());

    const cleanNode = (node: Node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        const tagName = el.tagName.toLowerCase();

        const attrsToRemove: string[] = [];
        for (let i = 0; i < el.attributes.length; i++) {
          const attr = el.attributes[i];
          const name = attr.name.toLowerCase();
          if (
            name.startsWith("data-") ||
            name.startsWith("xml:") ||
            name === "paraid" ||
            name === "paraeid" ||
            name === "width" ||
            name === "height" ||
            name === "cellspacing" ||
            name === "cellpadding" ||
            name === "border" ||
            name === "valign" ||
            name === "bgcolor" ||
            (name === "class" &&
              (attr.value.includes("SCXW") ||
                attr.value.includes("OutlineElement") ||
                attr.value.includes("Paragraph") ||
                attr.value.includes("TextRun") ||
                attr.value.includes("NormalTextRun") ||
                attr.value.includes("Mso") ||
                attr.value.includes("EOP")))
          ) {
            attrsToRemove.push(attr.name);
          }
        }
        attrsToRemove.forEach((a) => el.removeAttribute(a));

        if (["table", "thead", "tbody", "tfoot", "tr", "th", "td"].includes(tagName)) {
          if (el.style.width) el.style.removeProperty("width");
          if (el.style.minWidth) el.style.removeProperty("min-width");
          if (el.style.maxWidth) el.style.removeProperty("max-width");
          if (el.style.height) el.style.removeProperty("height");
          if (el.style.fontFamily) el.style.removeProperty("font-family");
          if (el.style.lineHeight) el.style.removeProperty("line-height");
          if (el.style.whiteSpace) el.style.removeProperty("white-space");
          if (el.style.wordBreak) el.style.removeProperty("word-break");
          if (!el.getAttribute("style")) el.removeAttribute("style");
        }

        Array.from(el.childNodes).forEach(cleanNode);

        if (tagName === "span" && el.attributes.length === 0) {
          const parent = el.parentNode;
          if (parent) {
            while (el.firstChild) {
              parent.insertBefore(el.firstChild, el);
            }
            parent.removeChild(el);
          }
        }
      }
    };

    Array.from(doc.body.childNodes).forEach(cleanNode);

    const tables = doc.querySelectorAll("table");
    tables.forEach((tbl) => {
      const firstRow = tbl.querySelector("tr");
      if (firstRow && !tbl.querySelector("thead")) {
        const thead = doc.createElement("thead");
        const tds = firstRow.querySelectorAll("td");
        if (tds.length > 0) {
          tds.forEach((td) => {
            const th = doc.createElement("th");
            th.innerHTML = td.innerHTML;
            td.replaceWith(th);
          });
        }
        thead.appendChild(firstRow);
        tbl.insertBefore(thead, tbl.firstChild);
      }
    });

    return doc.body.innerHTML;
  } catch {
    return html;
  }
}

// Sanitizes tables in DOM: cleans fixed width constraints, fixes split numbers like 1<br>0, and aligns number columns
function sanitizeEditorTables(container: HTMLElement | null) {
  if (!container) return;
  const tables = container.querySelectorAll("table");
  if (tables.length === 0) return;

  tables.forEach((tbl) => {
    tbl.querySelectorAll("colgroup, col").forEach((col) => col.remove());

    tbl.removeAttribute("width");
    tbl.removeAttribute("border");
    tbl.removeAttribute("cellspacing");
    tbl.removeAttribute("cellpadding");
    (tbl as HTMLElement).style.removeProperty("width");
    (tbl as HTMLElement).style.removeProperty("table-layout");

    const rows = Array.from(tbl.querySelectorAll("tr"));
    const firstRow = rows[0];
    const firstHeader = firstRow?.children[0];
    const headerText = (firstHeader?.textContent || "").trim().toLowerCase();

    const isIndexCol =
      headerText === "no." ||
      headerText === "no" ||
      headerText === "s.no." ||
      headerText === "s.no" ||
      headerText === "sr. no." ||
      headerText === "sr no" ||
      headerText === "#" ||
      headerText === "sl. no." ||
      headerText === "sl no";

    rows.forEach((row, rowIdx) => {
      const firstCell = row.children[0] as HTMLElement | undefined;
      if (firstCell) {
        let inner = firstCell.innerHTML;
        if (/(\d+)\s*<br\s*\/?>\s*(\d+)/i.test(inner)) {
          inner = inner.replace(/(\d+)\s*<br\s*\/?>\s*(\d+)/gi, "$1$2");
          firstCell.innerHTML = inner;
        }

        const text = (firstCell.textContent || "").trim();
        const isNumCell = (rowIdx > 0 && /^\d{1,4}\.?$/.test(text)) || isIndexCol;

        if (isNumCell) {
          firstCell.classList.add("col-number");
          firstCell.style.width = "72px";
          firstCell.style.minWidth = "72px";
          firstCell.style.textAlign = "center";
          firstCell.style.whiteSpace = "nowrap";
          firstCell.style.paddingLeft = "8px";
          firstCell.style.paddingRight = "8px";
        }
      }

      Array.from(row.children).forEach((cell) => {
        const htmlCell = cell as HTMLElement;
        htmlCell.removeAttribute("width");
        htmlCell.removeAttribute("height");
        htmlCell.removeAttribute("valign");
        htmlCell.removeAttribute("align");
        if (!htmlCell.classList.contains("col-number")) {
          if (htmlCell.style.width) htmlCell.style.removeProperty("width");
          if (htmlCell.style.minWidth) htmlCell.style.removeProperty("min-width");
        }
        if (htmlCell.style.maxWidth) htmlCell.style.removeProperty("max-width");
        if (htmlCell.style.height) htmlCell.style.removeProperty("height");
        if (htmlCell.style.wordBreak) htmlCell.style.removeProperty("word-break");

        htmlCell.querySelectorAll("p, div, span").forEach((child) => {
          const htmlChild = child as HTMLElement;
          if (htmlChild.style.width) htmlChild.style.removeProperty("width");
          if (htmlChild.style.wordBreak) htmlChild.style.removeProperty("word-break");
          if (htmlChild.style.whiteSpace) htmlChild.style.removeProperty("white-space");
          htmlChild.style.margin = "0";
          htmlChild.style.padding = "0";
        });
      });
    });
  });
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

interface ActiveFormats {
  block: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "blockquote" | "pre" | "";
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikeThrough: boolean;
  alignLeft: boolean;
  alignCenter: boolean;
  alignRight: boolean;
  alignJustify: boolean;
  bulletList: boolean;
  orderedList: boolean;
  link: boolean;
}

const COLOR_PRESETS = [
  "#0f172a",
  "#652a7c",
  "#4338ca",
  "#0369a1",
  "#047857",
  "#b45309",
  "#be123c",
  "#64748b",
];

const SPACING_OPTIONS = [
  { label: "Compact (1.3)", lineHeight: "1.35", marginBottom: "0.5em" },
  { label: "Standard (1.6)", lineHeight: "1.6", marginBottom: "0.9em" },
  { label: "Relaxed (1.85)", lineHeight: "1.85", marginBottom: "1.15em" },
  { label: "Spacious (2.1)", lineHeight: "2.1", marginBottom: "1.4em" },
];

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write your article content here...",
  minHeightClass = "min-h-[380px]",
}: RichTextEditorProps) {
  const [activeTab, setActiveTab] = useState<"visual" | "preview" | "split" | "code">("visual");
  const editorRef = useRef<HTMLDivElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const isInternalUpdate = useRef(false);

  const [activeFormats, setActiveFormats] = useState<ActiveFormats>({
    block: "p",
    bold: false,
    italic: false,
    underline: false,
    strikeThrough: false,
    alignLeft: false,
    alignCenter: false,
    alignRight: false,
    alignJustify: false,
    bulletList: false,
    orderedList: false,
    link: false,
  });

  // Popovers & Modals
  const [colorPopoverOpen, setColorPopoverOpen] = useState(false);
  const [spacingPopoverOpen, setSpacingPopoverOpen] = useState(false);

  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");
  const [linkTargetBlank, setLinkTargetBlank] = useState(true);
  const [linkNofollow, setLinkNofollow] = useState(false);
  const [isEditingLink, setIsEditingLink] = useState(false);
  const editingAnchorRef = useRef<HTMLAnchorElement | null>(null);

  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [mediaLibraryOpen, setMediaLibraryOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [imageCaption, setImageCaption] = useState("");
  const [imageUploading, setImageUploading] = useState(false);
  const [imageModalError, setImageModalError] = useState<string | null>(null);
  const [isEditingImg, setIsEditingImg] = useState(false);
  const editingImgRef = useRef<HTMLImageElement | null>(null);

  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoMode, setVideoMode] = useState<"youtube" | "upload">("youtube");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [youtubeTitle, setYoutubeTitle] = useState("");
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState("");
  const [uploadedVideoAlt, setUploadedVideoAlt] = useState("");
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoModalError, setVideoModalError] = useState<string | null>(null);

  const [tableModalOpen, setTableModalOpen] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [tableHasHeader, setTableHasHeader] = useState(true);
  const [insideTable, setInsideTable] = useState(false);

  const saveSelection = useCallback(() => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  }, []);

  const restoreSelection = useCallback(() => {
    const range = savedRangeRef.current;
    if (!range) return;
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }, []);

  const syncHtmlToParent = useCallback(() => {
    if (!editorRef.current) return;
    sanitizeEditorTables(editorRef.current);
    isInternalUpdate.current = true;
    onChange(editorRef.current.innerHTML);
  }, [onChange]);

  // Sync external `value` prop into contentEditable DOM
  useEffect(() => {
    if (isInternalUpdate.current) {
      isInternalUpdate.current = false;
      return;
    }
    if (editorRef.current && editorRef.current.innerHTML !== (value || "")) {
      editorRef.current.innerHTML = value || "";
      sanitizeEditorTables(editorRef.current);
    }
  }, [value, activeTab]);

  const updateActiveFormats = useCallback(() => {
    if (typeof document === "undefined") return;
    const sel = window.getSelection();
    if (!sel || !editorRef.current?.contains(sel.anchorNode)) return;

    let node: Node | null = sel.anchorNode;
    let foundBlock: ActiveFormats["block"] = "";
    let foundLink = false;
    let foundTable = false;

    while (node && node !== editorRef.current) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const tag = (node as HTMLElement).tagName.toLowerCase();
        if (!foundBlock && ["h1", "h2", "h3", "h4", "h5", "h6", "p", "blockquote", "pre"].includes(tag)) {
          foundBlock = tag as ActiveFormats["block"];
        }
        if (tag === "a") foundLink = true;
        if (tag === "table") foundTable = true;
      }
      node = node.parentNode;
    }

    setInsideTable(foundTable);
    setActiveFormats({
      block: foundBlock || "p",
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      strikeThrough: document.queryCommandState("strikeThrough"),
      alignLeft: document.queryCommandState("justifyLeft"),
      alignCenter: document.queryCommandState("justifyCenter"),
      alignRight: document.queryCommandState("justifyRight"),
      alignJustify: document.queryCommandState("justifyFull"),
      bulletList: document.queryCommandState("insertUnorderedList"),
      orderedList: document.queryCommandState("insertOrderedList"),
      link: foundLink,
    });
  }, []);

  const execCmd = (command: string, val?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, val);
    syncHtmlToParent();
    updateActiveFormats();
  };

  const insertHtmlAtCursor = (html: string) => {
    editorRef.current?.focus();
    restoreSelection();
    document.execCommand("insertHTML", false, html);
    syncHtmlToParent();
  };

  const applyVerticalSpacing = (lineHeight: string, marginBottom: string) => {
    editorRef.current?.focus();
    const sel = window.getSelection();
    if (sel && sel.anchorNode && editorRef.current?.contains(sel.anchorNode)) {
      let node: Node | null = sel.anchorNode;
      while (node && node !== editorRef.current) {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const el = node as HTMLElement;
          if (["p", "li", "blockquote", "div", "h1", "h2", "h3", "h4"].includes(el.tagName.toLowerCase())) {
            el.style.lineHeight = lineHeight;
            el.style.marginBottom = marginBottom;
            break;
          }
        }
        node = node.parentNode;
      }
    } else if (editorRef.current) {
      editorRef.current.querySelectorAll("p, li, blockquote").forEach((el) => {
        (el as HTMLElement).style.lineHeight = lineHeight;
        (el as HTMLElement).style.marginBottom = marginBottom;
      });
    }
    setSpacingPopoverOpen(false);
    syncHtmlToParent();
  };

  const handleOpenLinkModal = () => {
    saveSelection();
    const sel = window.getSelection();
    let anchor: HTMLAnchorElement | null = null;
    if (sel?.anchorNode) {
      let n: Node | null = sel.anchorNode;
      while (n && n !== editorRef.current) {
        if (n.nodeType === Node.ELEMENT_NODE && (n as HTMLElement).tagName.toLowerCase() === "a") {
          anchor = n as HTMLAnchorElement;
          break;
        }
        n = n.parentNode;
      }
    }

    if (anchor) {
      editingAnchorRef.current = anchor;
      setIsEditingLink(true);
      setLinkUrl(anchor.getAttribute("href") || "");
      setLinkText(anchor.textContent || "");
      setLinkTargetBlank(anchor.getAttribute("target") === "_blank");
      setLinkNofollow((anchor.getAttribute("rel") || "").includes("nofollow"));
    } else {
      editingAnchorRef.current = null;
      setIsEditingLink(false);
      setLinkUrl("https://");
      setLinkText(sel?.toString() || "");
      setLinkTargetBlank(true);
      setLinkNofollow(false);
    }
    setLinkModalOpen(true);
  };

  const handleSaveLink = () => {
    const trimmed = linkUrl.trim();
    if (!trimmed) return;
    const rel = linkNofollow ? "nofollow noopener noreferrer" : "noopener noreferrer";
    const target = linkTargetBlank ? "_blank" : "_self";

    const anchorEl = editingAnchorRef.current;
    if (anchorEl) {
      anchorEl.setAttribute("href", trimmed);
      anchorEl.setAttribute("target", target);
      anchorEl.setAttribute("rel", rel);
      if (linkText.trim()) anchorEl.textContent = linkText.trim();
      syncHtmlToParent();
    } else {
      const label = escapeHtmlAttr(linkText.trim() || trimmed);
      const html = `<a href="${escapeHtmlAttr(trimmed)}" target="${target}" rel="${rel}">${label}</a>`;
      insertHtmlAtCursor(html);
    }
    editingAnchorRef.current = null;
    setIsEditingLink(false);
    setLinkModalOpen(false);
  };

  const handleUploadImageForModal = async (file: File) => {
    const err = validateImageFile(file);
    if (err) {
      setImageModalError(err);
      return;
    }
    setImageModalError(null);
    setImageUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.url) {
        setImageModalError(data?.error || "Image upload failed.");
      } else {
        setImageUrl(data.url);
      }
    } catch {
      setImageModalError("Network error while uploading image.");
    } finally {
      setImageUploading(false);
    }
  };

  const handleSaveImage = () => {
    const safe = sanitizeSafeUrl(imageUrl);
    if (!safe) {
      setImageModalError("Please enter a valid http(s) or /uploads/ image URL.");
      return;
    }
    const imgEl = editingImgRef.current;
    if (imgEl) {
      imgEl.setAttribute("src", safe);
      imgEl.setAttribute("alt", imageAlt.trim());
      syncHtmlToParent();
    } else {
      const captionHtml = imageCaption.trim()
        ? `<figcaption>${escapeHtmlAttr(imageCaption.trim())}</figcaption>`
        : "";
      const imgHtml = captionHtml
        ? `<figure><img src="${escapeHtmlAttr(safe)}" alt="${escapeHtmlAttr(imageAlt.trim())}" />${captionHtml}</figure><p></p>`
        : `<img src="${escapeHtmlAttr(safe)}" alt="${escapeHtmlAttr(imageAlt.trim())}" /><p></p>`;
      insertHtmlAtCursor(imgHtml);
    }
    setImageModalOpen(false);
    editingImgRef.current = null;
    setIsEditingImg(false);
    setImageUrl("");
    setImageAlt("");
    setImageCaption("");
    setImageModalError(null);
  };

  const handleUploadVideoForModal = async (file: File) => {
    const videoError = validateVideoFile(file);
    if (videoError) {
      setVideoModalError(videoError);
      return;
    }
    setVideoModalError(null);
    setVideoUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.url) {
        setVideoModalError(data?.error || "Video upload failed.");
      } else {
        setUploadedVideoUrl(data.url);
      }
    } catch {
      setVideoModalError("Network error while uploading video.");
    } finally {
      setVideoUploading(false);
    }
  };

  const handleInsertVideo = () => {
    if (videoMode === "youtube") {
      const embed = toYouTubeEmbedUrl(youtubeUrl);
      if (!embed) {
        setVideoModalError("Please enter a valid YouTube link or 11-character video ID.");
        return;
      }
      const titleAttr = escapeHtmlAttr(youtubeTitle.trim() || "YouTube Video");
      const html = `<div style="margin:1.25rem 0;"><iframe src="${escapeHtmlAttr(embed)}" title="${titleAttr}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div><p></p>`;
      insertHtmlAtCursor(html);
    } else {
      const safe = sanitizeSafeUrl(uploadedVideoUrl);
      if (!safe) {
        setVideoModalError("Please upload a video or paste a valid video URL.");
        return;
      }
      const mime = inferVideoMimeType(safe);
      const altAttr = escapeHtmlAttr(uploadedVideoAlt.trim() || "Video");
      const html = `<div style="margin:1.25rem 0;"><video controls preload="metadata" playsinline aria-label="${altAttr}" style="width:100%;border-radius:12px;"><source src="${escapeHtmlAttr(safe)}" type="${mime}" /></video></div><p></p>`;
      insertHtmlAtCursor(html);
    }
    setVideoModalOpen(false);
    setYoutubeUrl("");
    setYoutubeTitle("");
    setUploadedVideoUrl("");
    setUploadedVideoAlt("");
    setVideoModalError(null);
  };

  const handleInsertTable = () => {
    const r = Math.max(1, Math.min(20, tableRows));
    const c = Math.max(1, Math.min(12, tableCols));
    let html = `<table>`;
    if (tableHasHeader) {
      html += `<thead><tr>`;
      for (let j = 0; j < c; j++) {
        html += `<th>Column ${j + 1}</th>`;
      }
      html += `</tr></thead>`;
    }
    html += `<tbody>`;
    const bodyRows = tableHasHeader ? r - 1 : r;
    for (let i = 0; i < Math.max(1, bodyRows); i++) {
      html += `<tr>`;
      for (let j = 0; j < c; j++) {
        html += `<td>Cell ${i + 1}.${j + 1}</td>`;
      }
      html += `</tr>`;
    }
    html += `</tbody></table><p></p>`;
    insertHtmlAtCursor(html);
    setTableModalOpen(false);
  };

  const handleAddTableRow = () => {
    const sel = window.getSelection();
    if (!sel?.anchorNode) return;
    let node: Node | null = sel.anchorNode;
    let tbl: HTMLTableElement | null = null;
    while (node && node !== editorRef.current) {
      if (node.nodeType === Node.ELEMENT_NODE && (node as HTMLElement).tagName.toLowerCase() === "table") {
        tbl = node as HTMLTableElement;
        break;
      }
      node = node.parentNode;
    }
    if (!tbl) return;
    const tbody = tbl.querySelector("tbody") || tbl;
    const firstRow = tbl.querySelector("tr");
    const cols = firstRow ? firstRow.children.length : 3;
    const newRow = document.createElement("tr");
    for (let i = 0; i < cols; i++) {
      const td = document.createElement("td");
      td.textContent = "Value";
      newRow.appendChild(td);
    }
    tbody.appendChild(newRow);
    syncHtmlToParent();
  };

  const btnCls = (active = false) =>
    `p-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
      active
        ? "bg-[#652a7c] text-white shadow-xs"
        : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
    }`;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      {/* Top Bar: View Mode Tabs + Toolbar */}
      <div className="border-b border-slate-200 bg-slate-50/90 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {/* Block / Headings */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("formatBlock", "p")}
            className={btnCls(activeFormats.block === "p")}
            title="Paragraph"
          >
            <Pilcrow className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("formatBlock", "h1")}
            className={btnCls(activeFormats.block === "h1")}
            title="Heading 1"
          >
            <Heading1 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("formatBlock", "h2")}
            className={btnCls(activeFormats.block === "h2")}
            title="Heading 2"
          >
            <Heading2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("formatBlock", "h3")}
            className={btnCls(activeFormats.block === "h3")}
            title="Heading 3"
          >
            <Heading3 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("formatBlock", "h4")}
            className={btnCls(activeFormats.block === "h4")}
            title="Heading 4"
          >
            <Heading4 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("formatBlock", "h5")}
            className={btnCls(activeFormats.block === "h5")}
            title="Heading 5"
          >
            <Heading5 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("formatBlock", "h6")}
            className={btnCls(activeFormats.block === "h6")}
            title="Heading 6"
          >
            <Heading6 className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-slate-300 mx-1" />

          {/* Text Formatting */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("bold")}
            className={btnCls(activeFormats.bold)}
            title="Bold"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("italic")}
            className={btnCls(activeFormats.italic)}
            title="Italic"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("underline")}
            className={btnCls(activeFormats.underline)}
            title="Underline"
          >
            <UnderlineIcon className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("strikeThrough")}
            className={btnCls(activeFormats.strikeThrough)}
            title="Strikethrough"
          >
            <Strikethrough className="w-3.5 h-3.5" />
          </button>

          {/* Text Color Picker */}
          <div className="relative">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setSpacingPopoverOpen(false);
                setColorPopoverOpen(!colorPopoverOpen);
              }}
              className={btnCls(colorPopoverOpen)}
              title="Text Color"
            >
              <Palette className="w-3.5 h-3.5" />
            </button>
            {colorPopoverOpen && (
              <div className="absolute left-0 top-full mt-1.5 z-40 bg-white rounded-xl border border-slate-200 shadow-lg p-2.5 flex items-center gap-1.5">
                {COLOR_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      execCmd("foreColor", hex);
                      setColorPopoverOpen(false);
                    }}
                    className="w-5 h-5 rounded-full border border-slate-200 hover:scale-110 transition-transform cursor-pointer"
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>
            )}
          </div>

          <span className="w-px h-4 bg-slate-300 mx-1" />

          {/* Lists & Spacing */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("insertUnorderedList")}
            className={btnCls(activeFormats.bulletList)}
            title="Bullet List"
          >
            <List className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("insertOrderedList")}
            className={btnCls(activeFormats.orderedList)}
            title="Numbered List"
          >
            <ListOrdered className="w-3.5 h-3.5" />
          </button>

          {/* Vertical Spacing */}
          <div className="relative">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setColorPopoverOpen(false);
                setSpacingPopoverOpen(!spacingPopoverOpen);
              }}
              className={btnCls(spacingPopoverOpen)}
              title="Vertical Spacing"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
            </button>
            {spacingPopoverOpen && (
              <div className="absolute left-0 top-full mt-1.5 z-40 w-44 bg-white rounded-xl border border-slate-200 shadow-lg p-1.5 space-y-0.5">
                <div className="px-2 py-1 text-[10px] font-bold uppercase text-slate-400">
                  Paragraph Spacing
                </div>
                {SPACING_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyVerticalSpacing(opt.lineHeight, opt.marginBottom)}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-700 hover:bg-purple-50 hover:text-[#652a7c] font-medium cursor-pointer"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="w-px h-4 bg-slate-300 mx-1" />

          {/* Alignment */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("justifyLeft")}
            className={btnCls(activeFormats.alignLeft)}
            title="Align Left"
          >
            <AlignLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("justifyCenter")}
            className={btnCls(activeFormats.alignCenter)}
            title="Align Center"
          >
            <AlignCenter className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("justifyRight")}
            className={btnCls(activeFormats.alignRight)}
            title="Align Right"
          >
            <AlignRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("justifyFull")}
            className={btnCls(activeFormats.alignJustify)}
            title="Justify"
          >
            <AlignJustify className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-slate-300 mx-1" />

          {/* Quote, Code, HR */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("formatBlock", "blockquote")}
            className={btnCls(activeFormats.block === "blockquote")}
            title="Blockquote"
          >
            <Quote className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("formatBlock", "pre")}
            className={btnCls(activeFormats.block === "pre")}
            title="Code Block"
          >
            <Code className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("insertHorizontalRule")}
            className={btnCls()}
            title="Divider Line"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-slate-300 mx-1" />

          {/* Links, Images, Videos, Tables */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleOpenLinkModal}
            className={btnCls(activeFormats.link)}
            title="Insert / Edit Link (DoFollow/NoFollow)"
          >
            <LinkIcon className="w-3.5 h-3.5" />
          </button>
          {activeFormats.link && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execCmd("unlink")}
              className={btnCls()}
              title="Remove Link"
            >
              <Unlink className="w-3.5 h-3.5 text-rose-600" />
            </button>
          )}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              saveSelection();
              editingImgRef.current = null;
              setIsEditingImg(false);
              setImageUrl("");
              setImageAlt("");
              setImageCaption("");
              setImageModalError(null);
              setImageModalOpen(true);
            }}
            className={btnCls()}
            title="Insert Image"
          >
            <ImageIcon className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              saveSelection();
              setVideoModalError(null);
              setVideoModalOpen(true);
            }}
            className={btnCls()}
            title="Insert YouTube or Video"
          >
            <VideoIcon className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              saveSelection();
              setTableModalOpen(true);
            }}
            className={btnCls(insideTable)}
            title="Insert Table"
          >
            <TableIcon className="w-3.5 h-3.5" />
          </button>
          {insideTable && (
            <>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleAddTableRow}
                className="px-2 py-1 rounded-lg bg-purple-50 text-[#652a7c] hover:bg-purple-100 text-[11px] font-bold cursor-pointer"
                title="Add Row to Table"
              >
                +Row
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  sanitizeEditorTables(editorRef.current);
                  syncHtmlToParent();
                }}
                className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold cursor-pointer"
                title="Fix Table Widths"
              >
                Fix Table
              </button>
            </>
          )}

          <span className="w-px h-4 bg-slate-300 mx-1" />

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("removeFormat")}
            className={btnCls()}
            title="Clear Formatting"
          >
            <RemoveFormatting className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("undo")}
            className={btnCls()}
            title="Undo"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCmd("redo")}
            className={btnCls()}
            title="Redo"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center bg-white border border-slate-200 rounded-xl p-0.5 shrink-0">
          {[
            { id: "visual", label: "Visual", icon: FileText },
            { id: "preview", label: "Preview", icon: Eye },
            { id: "split", label: "Split", icon: Columns2 },
            { id: "code", label: "HTML", icon: Code },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  active ? "bg-[#652a7c] text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Editor Body */}
      <div
        className={
          activeTab === "split"
            ? "grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200"
            : ""
        }
      >
        {(activeTab === "visual" || activeTab === "split") && (
          <div className="relative bg-white">
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              data-placeholder={placeholder}
              onInput={syncHtmlToParent}
              onKeyUp={updateActiveFormats}
              onMouseUp={updateActiveFormats}
              onBlur={saveSelection}
              onClick={(e) => {
                const target = e.target as HTMLElement;
                if (target.tagName.toLowerCase() === "img") {
                  const img = target as HTMLImageElement;
                  editingImgRef.current = img;
                  setIsEditingImg(true);
                  setImageUrl(img.getAttribute("src") || "");
                  setImageAlt(img.getAttribute("alt") || "");
                  setImageCaption("");
                  setImageModalError(null);
                  setImageModalOpen(true);
                }
              }}
              onPaste={(e) => {
                const html = e.clipboardData.getData("text/html");
                if (html) {
                  e.preventDefault();
                  const cleaned = cleanPastedHtml(html);
                  document.execCommand("insertHTML", false, cleaned);
                  sanitizeEditorTables(editorRef.current);
                  syncHtmlToParent();
                }
              }}
              className={`prose prose-slate max-w-none p-5 ${minHeightClass} outline-none text-sm text-slate-800 [&_table]:w-full [&_table]:border-collapse [&_th]:bg-slate-100 [&_th]:p-2 [&_th]:border [&_th]:border-slate-300 [&_td]:p-2 [&_td]:border [&_td]:border-slate-300 [&_img]:max-w-full [&_img]:rounded-xl [&_img]:cursor-pointer [&_a]:text-[#652a7c] [&_a]:underline [&_iframe]:w-full [&_iframe]:aspect-video [&_iframe]:rounded-xl empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400`}
            />
          </div>
        )}

        {(activeTab === "preview" || activeTab === "split") && (
          <div className={`p-5 bg-slate-50/40 overflow-y-auto ${minHeightClass}`}>
            {activeTab === "split" && (
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                Sanitized Public Preview
              </div>
            )}
            <div
              className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-a:text-[#652a7c] [&_table]:w-full [&_table]:border-collapse [&_th]:bg-slate-100 [&_th]:p-2 [&_th]:border [&_th]:border-slate-300 [&_td]:p-2 [&_td]:border [&_td]:border-slate-300 [&_img]:rounded-xl [&_iframe]:w-full [&_iframe]:aspect-video [&_iframe]:rounded-xl [&_video]:w-full [&_video]:rounded-xl"
              dangerouslySetInnerHTML={{
                __html: sanitizePublicHtml(
                  value || `<p class="text-slate-400 italic">Nothing to preview yet.</p>`
                ),
              }}
            />
          </div>
        )}

        {activeTab === "code" && (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="<p>Write clean HTML here...</p>"
            className={`w-full ${minHeightClass} p-4 bg-slate-950 text-emerald-300 font-mono text-xs leading-relaxed outline-none resize-y`}
          />
        )}
      </div>

      {/* Footer Info */}
      <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-[11px] text-slate-500">
        <span>
          Supports Word/Docs paste cleanup, DoFollow/NoFollow links, videos, and click-to-edit
          images.
        </span>
        <span className="font-mono">
          {(value || "").replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length} words
        </span>
      </div>

      {/* Link Modal */}
      {linkModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs"
          onClick={() => setLinkModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <LinkIcon className="w-4 h-4 text-[#652a7c]" />
                {isEditingLink ? "Edit Link" : "Insert Hyperlink"}
              </h3>
              <button
                type="button"
                onClick={() => setLinkModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Destination URL *</label>
                <input
                  type="text"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://dusoladmission.edukyu.com/..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-[#652a7c]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Anchor Text</label>
                <input
                  type="text"
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
                  placeholder="Click here for DU SOL details"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#652a7c]"
                />
              </div>
              <div className="flex flex-col gap-2 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={linkTargetBlank}
                    onChange={(e) => setLinkTargetBlank(e.target.checked)}
                    className="rounded text-[#652a7c]"
                  />
                  <span>Open in new tab (`target=&quot;_blank&quot;`)</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={linkNofollow}
                    onChange={(e) => setLinkNofollow(e.target.checked)}
                    className="rounded text-[#652a7c]"
                  />
                  <span>Mark as `rel=&quot;nofollow&quot;` (unchecked = DoFollow)</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setLinkModalOpen(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveLink}
                className="px-4 py-2 rounded-xl bg-[#652a7c] hover:bg-[#522166] text-white text-xs font-bold cursor-pointer"
              >
                {isEditingLink ? "Update Link" : "Insert Link"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Modal */}
      {imageModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs"
          onClick={() => setImageModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                {isEditingImg ? <Edit2 className="w-4 h-4 text-[#652a7c]" /> : <ImageIcon className="w-4 h-4 text-[#652a7c]" />}
                {isEditingImg ? "Edit Image Attributes" : "Insert Image"}
              </h3>
              <button
                type="button"
                onClick={() => setImageModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {imageModalError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {imageModalError}
              </div>
            )}

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-[#652a7c]/40 bg-purple-50/50 text-[#652a7c] text-xs font-bold cursor-pointer hover:bg-purple-50">
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>{imageUploading ? "Uploading..." : "Upload New"}</span>
                  <input
                    type="file"
                    accept={ALLOWED_IMAGE_ACCEPT}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadImageForModal(f);
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setMediaLibraryOpen(true)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-bold cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-[#652a7c]" />
                  <span>Media Library</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Image URL</label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/uploads/... or https://..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-[#652a7c]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Alt Text (SEO & Accessibility)
                </label>
                <input
                  type="text"
                  value={imageAlt}
                  onChange={(e) => setImageAlt(e.target.value)}
                  placeholder="Descriptive alt text for DU SOL image"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#652a7c]"
                />
              </div>

              {!isEditingImg && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Caption (optional)
                  </label>
                  <input
                    type="text"
                    value={imageCaption}
                    onChange={(e) => setImageCaption(e.target.value)}
                    placeholder="Optional caption displayed below image"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#652a7c]"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-2">
              {isEditingImg ? (
                <button
                  type="button"
                  onClick={() => {
                    editingImgRef.current?.remove();
                    syncHtmlToParent();
                    setImageModalOpen(false);
                    editingImgRef.current = null;
                    setIsEditingImg(false);
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold cursor-pointer"
                >
                  Delete Image
                </button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setImageModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveImage}
                  className="px-4 py-2 rounded-xl bg-[#652a7c] hover:bg-[#522166] text-white text-xs font-bold cursor-pointer"
                >
                  {isEditingImg ? "Save Changes" : "Insert Image"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Modal */}
      {videoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs"
          onClick={() => setVideoModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <VideoIcon className="w-4 h-4 text-[#652a7c]" />
                Insert Video
              </h3>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setVideoMode("youtube");
                  setVideoModalError(null);
                }}
                className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  videoMode === "youtube" ? "bg-white text-rose-600 shadow-xs" : "text-slate-600"
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5" />
                YouTube Embed
              </button>
              <button
                type="button"
                onClick={() => {
                  setVideoMode("upload");
                  setVideoModalError(null);
                }}
                className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  videoMode === "upload" ? "bg-white text-[#652a7c] shadow-xs" : "text-slate-600"
                }`}
              >
                <UploadCloud className="w-3.5 h-3.5" />
                Upload / Direct MP4
              </button>
            </div>

            {videoModalError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {videoModalError}
              </div>
            )}

            {videoMode === "youtube" ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    YouTube URL or Video ID *
                  </label>
                  <input
                    type="text"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-[#652a7c]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Video Title (optional)
                  </label>
                  <input
                    type="text"
                    value={youtubeTitle}
                    onChange={(e) => setYoutubeTitle(e.target.value)}
                    placeholder="DU SOL Admission Process Video"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#652a7c]"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-[#652a7c] cursor-pointer text-xs font-bold text-slate-700">
                  <UploadCloud className="w-4 h-4 text-[#652a7c]" />
                  <span>{videoUploading ? "Uploading video..." : "Upload MP4 / WebM / MOV (max 4MB)"}</span>
                  <input
                    type="file"
                    accept={ALLOWED_VIDEO_ACCEPT}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadVideoForModal(f);
                    }}
                  />
                </label>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Or Direct Video URL
                  </label>
                  <input
                    type="text"
                    value={uploadedVideoUrl}
                    onChange={(e) => setUploadedVideoUrl(e.target.value)}
                    placeholder="/uploads/video.mp4"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-[#652a7c]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Video Description / Alt Text
                  </label>
                  <input
                    type="text"
                    value={uploadedVideoAlt}
                    onChange={(e) => setUploadedVideoAlt(e.target.value)}
                    placeholder="Walkthrough of DU SOL student dashboard"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#652a7c]"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleInsertVideo}
                className="px-4 py-2 rounded-xl bg-[#652a7c] hover:bg-[#522166] text-white text-xs font-bold cursor-pointer"
              >
                Insert Video
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table Modal */}
      {tableModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs"
          onClick={() => setTableModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <TableIcon className="w-4 h-4 text-[#652a7c]" />
                Insert Data Table
              </h3>
              <button
                type="button"
                onClick={() => setTableModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Rows</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={tableRows}
                  onChange={(e) => setTableRows(Number(e.target.value) || 2)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#652a7c]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Columns</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={tableCols}
                  onChange={(e) => setTableCols(Number(e.target.value) || 2)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#652a7c]"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={tableHasHeader}
                onChange={(e) => setTableHasHeader(e.target.checked)}
                className="rounded text-[#652a7c]"
              />
              <span>Include Header Row (`&lt;thead&gt;`)</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTableModalOpen(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleInsertTable}
                className="px-4 py-2 rounded-xl bg-[#652a7c] hover:bg-[#522166] text-white text-xs font-bold cursor-pointer"
              >
                Insert Table
              </button>
            </div>
          </div>
        </div>
      )}

      <MediaLibraryModal
        open={mediaLibraryOpen}
        onClose={() => setMediaLibraryOpen(false)}
        onSelect={(url) => {
          setImageUrl(url);
          setImageModalError(null);
        }}
        title="Select Image for Editor"
      />
    </div>
  );
}

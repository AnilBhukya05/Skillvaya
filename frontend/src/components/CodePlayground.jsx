import { useMemo, useState } from "react";
import { Btn } from "./Shared";

const startingHTML =
  '<main><h1>My learning page</h1><p>Practice semantic HTML and CSS.</p><button type="button">Continue</button></main>';
const startingCSS =
  "body { font-family: system-ui, sans-serif; margin: 24px; color: #143332; }\nmain { max-width: 480px; padding: 24px; border: 1px solid #d5e5df; border-radius: 12px; }\nbutton { background: #155b58; color: white; padding: 10px 18px; border: 0; border-radius: 6px; }";
const tags = new Set(
  "main section article aside header footer nav div span p h1 h2 h3 h4 h5 h6 ul ol li dl dt dd strong em b i small code pre blockquote figure figcaption hr br table caption thead tbody tfoot tr th td form fieldset legend label input textarea select option button a".split(
    " ",
  ),
);
const attrs = new Set(
  "id class title role type name value placeholder for required disabled checked selected scope colspan rowspan rows cols tabindex aria-label aria-labelledby aria-describedby aria-hidden".split(
    " ",
  ),
);

function safeMarkup(source) {
  const template = document.createElement("template");
  template.innerHTML = source;
  for (const el of [...template.content.querySelectorAll("*")]) {
    if (
      el.namespaceURI !== "http://www.w3.org/1999/xhtml" ||
      !tags.has(el.localName)
    ) {
      el.remove();
      continue;
    }
    for (const a of [...el.attributes]) {
      if (
        !attrs.has(a.name) &&
        !(a.name === "href" && /^#[\w-]+$/.test(a.value))
      )
        el.removeAttribute(a.name);
    }
    if (el.localName === "button") el.setAttribute("type", "button");
  }
  return template.innerHTML;
}
function preview(html, css) {
  return (
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'"><style>' +
    css.replace(/<\/style/gi, "") +
    "</style></head><body>" +
    safeMarkup(html) +
    "</body></html>"
  );
}
export default function CodePlayground() {
  const [html, setHtml] = useState(startingHTML);
  const [css, setCss] = useState(startingCSS);
  const [output, setOutput] = useState(() =>
    preview(startingHTML, startingCSS),
  );
  const [checks, setChecks] = useState(null);
  const [narrow, setNarrow] = useState(false);
  const [editor, setEditor] = useState("html");
  const dirty = useMemo(
    () => preview(html, css) !== output,
    [html, css, output],
  );
  function run() {
    setOutput(preview(html, css));
    setChecks(null);
  }
  function inspect() {
    const t = document.createElement("template");
    t.innerHTML = safeMarkup(html);
    const d = t.content;
    const fields = [
      ...d.querySelectorAll("input:not([type=hidden]), textarea, select"),
    ];
    const labels = [...d.querySelectorAll("label")];
    setChecks([
      { title: "At least one main landmark", pass: !!d.querySelector("main") },
      {
        title: "A non-empty page heading",
        pass: [...d.querySelectorAll("h1")].some((x) => x.textContent.trim()),
      },
      {
        title: "All form fields have an associated label or accessible name",
        pass: fields.length
          ? fields.every(
              (f) =>
                !!f.getAttribute("aria-label")?.trim() ||
                !!f.closest("label") ||
                (f.id && labels.some((l) => l.htmlFor === f.id)) ||
                !!f.getAttribute("aria-labelledby")?.trim(),
            )
          : null,
      },
    ]);
    setOutput(preview(html, css));
  }
  return (
    <section className="rounded-2xl border border-line bg-canvas p-4 sm:p-5">
      <h3 className="text-lg font-bold">HTML &amp; CSS playground</h3>
      <p className="mt-2 text-sm leading-6 text-muted">
        Edit, run and inspect your own layout. Scripts, external resources and
        form submissions are blocked in this restricted preview. For full web
        projects, use VS Code.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {["html", "css"].map((kind) => (
          <button
            type="button"
            key={kind}
            aria-pressed={editor === kind}
            onClick={() => setEditor(kind)}
            className={
              "rounded-lg px-4 py-2 text-sm font-semibold " +
              (editor === kind
                ? "bg-brand text-white"
                : "bg-white text-brand border border-line")
            }
          >
            {kind.toUpperCase()}
          </button>
        ))}
      </div>
      <label className="mt-3 block text-xs font-semibold text-muted">
        Edit {editor.toUpperCase()}
        <textarea
          spellCheck={false}
          value={editor === "html" ? html : css}
          maxLength={30000}
          onChange={(e) =>
            editor === "html" ? setHtml(e.target.value) : setCss(e.target.value)
          }
          className="mt-2 min-h-52 w-full resize-y rounded-lg bg-[#152b2b] p-4 font-mono text-sm leading-6 text-white focus:outline-mint"
        />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Btn onClick={run}>Run preview</Btn>
        <Btn variant="secondary" onClick={inspect}>
          Check structure
        </Btn>
        <button
          type="button"
          className="text-sm font-semibold text-brand underline"
          onClick={() => {
            setHtml(startingHTML);
            setCss(startingCSS);
            setOutput(preview(startingHTML, startingCSS));
            setChecks(null);
          }}
        >
          Reset
        </button>
        {dirty && (
          <span className="text-xs text-muted">Changes not run yet</span>
        )}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-muted">Preview</span>
        <button
          type="button"
          onClick={() => setNarrow((x) => !x)}
          className="text-xs font-semibold text-brand underline"
        >
          {narrow ? "Full width" : "Mobile width"}
        </button>
      </div>
      <div className="mt-2 overflow-auto rounded-xl border border-line bg-white p-2">
        <iframe
          sandbox=""
          title="Restricted learner HTML and CSS preview"
          srcDoc={output}
          className="mx-auto block h-80 bg-white"
          style={{ width: narrow ? "min(360px, 100%)" : "100%" }}
        />
      </div>
      {checks && (
        <div className="mt-4 rounded-xl bg-white border border-line p-4">
          <h4 className="font-semibold">Basic structure checks</h4>
          <p className="mt-1 text-xs text-muted">
            These simple checks are not a full accessibility audit, CSS
            validator or automatic exercise grader.
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {checks.map((c) => (
              <li
                key={c.title}
                className={
                  c.pass === true
                    ? "text-brand"
                    : c.pass === null
                      ? "text-muted"
                      : "text-amber-800"
                }
              >
                {c.pass === true
                  ? "Pass"
                  : c.pass === null
                    ? "Not applicable"
                    : "Review"}{" "}
                — {c.title}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

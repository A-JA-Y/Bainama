"use client";

import { useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, FileText, Plus, Trash2, Upload } from "lucide-react";

// ---------- helpers ----------

export function getIn(object, path) {
  return path.reduce((value, key) => (value === null || value === undefined ? undefined : value[key]), object);
}

export function setIn(object, path, value) {
  const [key, ...rest] = path;
  const base = object ?? (typeof key === "number" ? [] : {});
  const copy = Array.isArray(base) ? [...base] : { ...base };
  copy[key] = rest.length ? setIn(base[key], rest, value) : value;
  return copy;
}

export const lines = (value = "") => value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);

export async function uploadFile(file) {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/api/admin/upload", { method: "POST", body });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Upload failed.");
  return result.src;
}

const isImage = (src) => /\.(webp|jpe?g|png|avif|gif)(\?|$)/i.test(src) || /^https?:\/\//i.test(src);

// ---------- simple inputs ----------

export function Text({ label, hint, value, onChange, wide = false, type = "text", ...props }) {
  const id = useId();
  return (
    <div className={`a-field${wide ? " a-field--wide" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} value={value ?? ""} onChange={(event) => onChange(event.target.value)} {...props} />
      {hint ? <p className="a-hint">{hint}</p> : null}
    </div>
  );
}

export function Area({ label, hint, value, onChange, rows = 4, wide = true, ...props }) {
  const id = useId();
  return (
    <div className={`a-field${wide ? " a-field--wide" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <textarea id={id} rows={rows} value={value ?? ""} onChange={(event) => onChange(event.target.value)} {...props} />
      {hint ? <p className="a-hint">{hint}</p> : null}
    </div>
  );
}

/** options: [{ value, label }] or plain strings */
export function Choice({ label, hint, value, onChange, options, wide = false, ...props }) {
  const id = useId();
  return (
    <div className={`a-field${wide ? " a-field--wide" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value ?? ""} onChange={(event) => onChange(event.target.value)} {...props}>
        {options.map((option) => {
          const item = typeof option === "string" ? { value: option, label: option } : option;
          return (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          );
        })}
      </select>
      {hint ? <p className="a-hint">{hint}</p> : null}
    </div>
  );
}

/** One choice out of a few, shown as a row of buttons. options: [{ value, label }] */
export function Pick({ label, hint, value, onChange, options, wide = true }) {
  const name = useId();
  return (
    <fieldset className={`a-field a-pick${wide ? " a-field--wide" : ""}`}>
      <legend className="a-label">{label}</legend>
      <div className="a-pick__options">
        {options.map((option) => (
          <label key={option.value} className={`a-pick__option${option.value === value ? " is-on" : ""}`}>
            <input type="radio" name={name} value={option.value} checked={option.value === value} onChange={() => onChange(option.value)} />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {hint ? <p className="a-hint">{hint}</p> : null}
    </fieldset>
  );
}

export function Check({ label, hint, checked, onChange }) {
  return (
    <label className="a-check">
      <input type="checkbox" checked={Boolean(checked)} onChange={(event) => onChange(event.target.checked)} />
      <span>
        {label}
        {hint ? <small>{hint}</small> : null}
      </span>
    </label>
  );
}

// ---------- images and files ----------

function UploadButton({ onFiles, multiple = false, accept = "image/*", label = "Upload", busy }) {
  const input = useRef(null);
  return (
    <>
      <button type="button" className="a-btn a-btn--ghost" onClick={() => input.current?.click()} disabled={busy}>
        <Upload size={15} aria-hidden="true" /> {busy ? "Uploading…" : label}
      </button>
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        onChange={(event) => {
          const files = [...(event.target.files || [])];
          event.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
    </>
  );
}

/** One image (or PDF with accept="application/pdf"): upload, or paste a path/URL. */
export function ImageInput({ label, hint, value, onChange, accept = "image/*", wide = true }) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function onFiles([file]) {
    setBusy(true);
    setError("");
    try {
      onChange(await uploadFile(file));
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={`a-field${wide ? " a-field--wide" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <div className="a-image">
        <div className="a-image__preview">
          {value ? (
            isImage(value) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value} alt="" />
            ) : (
              <FileText size={28} aria-hidden="true" />
            )
          ) : (
            <span>None</span>
          )}
        </div>
        <div className="a-image__controls">
          <input id={id} value={value ?? ""} onChange={(event) => onChange(event.target.value)} placeholder="/media/… or https://…" />
          <div className="a-row">
            <UploadButton onFiles={onFiles} accept={accept} busy={busy} />
            {value ? (
              <button type="button" className="a-btn a-btn--ghost" onClick={() => onChange("")}>
                <Trash2 size={15} aria-hidden="true" /> Remove
              </button>
            ) : null}
          </div>
        </div>
      </div>
      {error ? <p className="a-error">{error}</p> : null}
      {hint ? <p className="a-hint">{hint}</p> : null}
    </div>
  );
}

function move(items, index, step) {
  const next = [...items];
  const target = index + step;
  if (target < 0 || target >= next.length) return items;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

/** A list of images with a caption each: items [{ src, [captionKey] }]. */
export function ImageList({ label, hint, items = [], onChange, captionKey = "alt", captionLabel = "Description", max = 24 }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");
  async function onFiles(files) {
    setBusy(true);
    setError("");
    const added = [];
    for (const file of files.slice(0, Math.max(0, max - items.length))) {
      try {
        added.push({ src: await uploadFile(file), [captionKey]: "" });
      } catch (problem) {
        setError(`${file.name}: ${problem.message}`);
      }
    }
    if (added.length) onChange([...items, ...added]);
    setBusy(false);
  }
  return (
    <div className="a-field a-field--wide">
      <span className="a-label">{label}</span>
      {hint ? <p className="a-hint">{hint}</p> : null}
      <ul className="a-list">
        {items.map((item, index) => (
          <li key={`${item.src}-${index}`} className="a-list__item">
            <div className="a-image__preview a-image__preview--small">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.src} alt="" />
            </div>
            <div className="a-list__fields">
              <input
                aria-label={`${captionLabel} for image ${index + 1}`}
                placeholder={captionLabel}
                value={item[captionKey] || ""}
                onChange={(event) => onChange(items.map((other, i) => (i === index ? { ...other, [captionKey]: event.target.value } : other)))}
              />
              <code>{item.src}</code>
            </div>
            <div className="a-list__actions">
              <button type="button" className="a-icon" onClick={() => onChange(move(items, index, -1))} aria-label="Move up" disabled={index === 0}>
                <ArrowUp size={15} />
              </button>
              <button type="button" className="a-icon" onClick={() => onChange(move(items, index, 1))} aria-label="Move down" disabled={index === items.length - 1}>
                <ArrowDown size={15} />
              </button>
              <button type="button" className="a-icon a-icon--danger" onClick={() => onChange(items.filter((_, i) => i !== index))} aria-label="Remove image">
                <Trash2 size={15} />
              </button>
            </div>
          </li>
        ))}
      </ul>
      {items.length < max ? (
        <div className="a-row">
          <UploadButton onFiles={onFiles} multiple busy={busy} label="Upload images" />
          <input className="a-inline-input" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="…or paste an image path / URL" aria-label="Image path or URL" />
          <button
            type="button"
            className="a-btn a-btn--ghost"
            disabled={!url.trim()}
            onClick={() => {
              onChange([...items, { src: url.trim(), [captionKey]: "" }]);
              setUrl("");
            }}
          >
            <Plus size={15} aria-hidden="true" /> Add
          </button>
        </div>
      ) : null}
      {error ? <p className="a-error">{error}</p> : null}
    </div>
  );
}

/** Rows of small objects, e.g. FAQs. fields: [{ key, label, multiline?, placeholder? }] */
export function Repeater({ label, hint, items = [], onChange, fields, addLabel = "Add", max = 30 }) {
  const blank = Object.fromEntries(fields.map((field) => [field.key, ""]));
  return (
    <div className="a-field a-field--wide">
      <span className="a-label">{label}</span>
      {hint ? <p className="a-hint">{hint}</p> : null}
      <ol className="a-repeater">
        {items.map((item, index) => (
          <li key={index} className="a-repeater__row">
            <div className={`a-repeater__fields a-repeater__fields--${fields.length}`}>
              {fields.map((field) => {
                const props = {
                  "aria-label": `${field.label} ${index + 1}`,
                  placeholder: field.placeholder || field.label,
                  value: item[field.key] ?? "",
                  onChange: (event) => onChange(items.map((other, i) => (i === index ? { ...other, [field.key]: event.target.value } : other))),
                };
                return field.multiline ? <textarea key={field.key} rows={3} {...props} className="a-span" /> : <input key={field.key} {...props} />;
              })}
            </div>
            <div className="a-list__actions">
              <button type="button" className="a-icon" onClick={() => onChange(move(items, index, -1))} aria-label="Move up" disabled={index === 0}>
                <ArrowUp size={15} />
              </button>
              <button type="button" className="a-icon" onClick={() => onChange(move(items, index, 1))} aria-label="Move down" disabled={index === items.length - 1}>
                <ArrowDown size={15} />
              </button>
              <button type="button" className="a-icon a-icon--danger" onClick={() => onChange(items.filter((_, i) => i !== index))} aria-label="Remove row">
                <Trash2 size={15} />
              </button>
            </div>
          </li>
        ))}
      </ol>
      {items.length < max ? (
        <button type="button" className="a-btn a-btn--ghost" onClick={() => onChange([...items, { ...blank }])}>
          <Plus size={15} aria-hidden="true" /> {addLabel}
        </button>
      ) : null}
    </div>
  );
}

export function Section({ title, description, children }) {
  return (
    <section className="a-card">
      <header className="a-card__head">
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </header>
      <div className="a-grid">{children}</div>
    </section>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Area, ImageInput, Section, Text, getIn, setIn } from "@/components/admin/fields";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";

const BLANK_ADVISOR = { name: "", role: "", bio: "", photo: "", phone: "", areas: "" };

export default function SettingsForm({ settings }) {
  const router = useRouter();
  const [form, setForm] = useState(settings);
  const [state, setState] = useState({ saving: false, error: "", saved: "" });
  const bind = (...path) => ({ value: getIn(form, path) ?? "", onChange: (value) => setForm((previous) => setIn(previous, path, value)) });
  const advisors = form.advisors || [];
  const setAdvisors = (next) => setForm((previous) => ({ ...previous, advisors: next }));

  async function save(event) {
    event.preventDefault();
    setState({ saving: true, error: "", saved: "" });
    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    }).catch(() => null);
    const result = (await response?.json().catch(() => ({}))) || {};
    if (!response?.ok) {
      setState({ saving: false, error: result.error || "Could not save settings.", saved: "" });
      return;
    }
    setForm(result.settings);
    setState({ saving: false, error: "", saved: "Settings saved. Empty fields stay hidden on the site." });
    router.refresh();
  }

  return (
    <form className="a-editor" onSubmit={save} noValidate>
      {state.error ? (
        <p className="a-alert a-alert--error" role="alert">
          {state.error}
        </p>
      ) : null}
      <Section title="Contact details" description="Shown in the header, footer and contact page. Leave a field empty to hide it.">
        <Text label="Phone" type="tel" placeholder="+91…" {...bind("phone")} />
        <Text label="WhatsApp number" type="tel" placeholder="+91…" hint="Adds the WhatsApp button to every page." {...bind("whatsapp")} />
        <Text label="Email" type="email" {...bind("email")} />
        <Text label="Office hours" placeholder="e.g. Mon–Sat, 10 am – 7 pm" {...bind("officeHours")} />
        <Area label="Office address" rows={3} {...bind("address")} />
        <Text label="Google Maps search for the office" hint="Shows a map on the contact page." wide {...bind("mapQuery")} />
        <Text label="UP RERA agent registration number" hint="Shown in the footer and on the About page." wide {...bind("reraAgentNumber")} />
      </Section>

      <Section title="Social profiles" description="Full links, e.g. https://www.instagram.com/…">
        <Text label="Instagram" type="url" {...bind("social", "instagram")} />
        <Text label="Facebook" type="url" {...bind("social", "facebook")} />
        <Text label="LinkedIn" type="url" {...bind("social", "linkedin")} />
        <Text label="YouTube" type="url" {...bind("social", "youtube")} />
        <Text label="X (Twitter)" type="url" {...bind("social", "x")} />
      </Section>

      <section className="a-card">
        <header className="a-card__head">
          <h2>Advisors</h2>
          <p>Named advisors with short bios appear on the About page; the first one is the byline on guides.</p>
        </header>
        <ol className="a-advisors">
          {advisors.map((advisor, index) => (
            <li key={index} className="a-card a-card--inner">
              <div className="a-grid">
                <Text label="Name" {...bind("advisors", index, "name")} />
                <Text label="Role" placeholder="e.g. Commercial property advisor" {...bind("advisors", index, "role")} />
                <Text label="Phone (optional)" type="tel" {...bind("advisors", index, "phone")} />
                <Text label="Areas covered" placeholder="e.g. Ecotech 3, Kasna, Sector 63" {...bind("advisors", index, "areas")} />
                <Area label="Bio" rows={3} {...bind("advisors", index, "bio")} />
                <ImageInput label="Photo" {...bind("advisors", index, "photo")} />
              </div>
              <div className="a-row">
                <button type="button" className="a-btn a-btn--ghost" disabled={index === 0} onClick={() => setAdvisors(advisors.map((item, i) => (i === index - 1 ? advisors[index] : i === index ? advisors[index - 1] : item)))}>
                  <ArrowUp size={15} aria-hidden="true" /> Move up
                </button>
                <button type="button" className="a-btn a-btn--ghost" disabled={index === advisors.length - 1} onClick={() => setAdvisors(advisors.map((item, i) => (i === index + 1 ? advisors[index] : i === index ? advisors[index + 1] : item)))}>
                  <ArrowDown size={15} aria-hidden="true" /> Move down
                </button>
                <button type="button" className="a-btn a-btn--danger" onClick={() => setAdvisors(advisors.filter((_, i) => i !== index))}>
                  <Trash2 size={15} aria-hidden="true" /> Remove
                </button>
              </div>
            </li>
          ))}
        </ol>
        {advisors.length < 12 ? (
          <button type="button" className="a-btn a-btn--ghost" onClick={() => setAdvisors([...advisors, { ...BLANK_ADVISOR }])}>
            <Plus size={15} aria-hidden="true" /> Add advisor
          </button>
        ) : null}
      </section>

      <div className="a-savebar">
        <div className="a-savebar__status" aria-live="polite">
          {state.saved ? <span className="a-ok">{state.saved}</span> : null}
        </div>
        <button type="submit" className="a-btn a-btn--primary" disabled={state.saving}>
          <Save size={16} aria-hidden="true" /> {state.saving ? "Saving…" : "Save settings"}
        </button>
      </div>
    </form>
  );
}

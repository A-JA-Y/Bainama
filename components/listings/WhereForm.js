"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

/**
 * The City / Location choice. Choosing either reloads the list at once; without
 * JavaScript the same form is sent with its Apply button.
 *
 * action: the page the choice applies to. keep: the page's other choices (mode, type),
 * carried along. cities / locations: [{ key, name, count }] (a location also has its city).
 */
export default function WhereForm({ action, keep = {}, cities, locations, city = "", location = "" }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function go(next) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...keep, ...next })) {
      if (value) query.set(key, value);
    }
    const text = query.toString();
    startTransition(() => router.push(text ? `${action}?${text}` : action, { scroll: false }));
  }

  return (
    <form
      className="where-form"
      action={action}
      method="get"
      aria-label="City and location"
      aria-busy={pending}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        go({ city: data.get("city"), location: data.get("location") });
      }}
    >
      {Object.entries(keep).map(([key, value]) => (value ? <input key={key} type="hidden" name={key} value={value} /> : null))}
      <div className="field">
        <label htmlFor="where-city">City</label>
        <select
          id="where-city"
          name="city"
          defaultValue={city}
          onChange={(event) => {
            // A location belongs to one city, so a new city starts with every location.
            event.currentTarget.form.elements.location.value = "";
            go({ city: event.currentTarget.value, location: "" });
          }}
        >
          <option value="">All cities</option>
          {cities.map((item) => (
            <option key={item.key} value={item.key}>
              {item.name} ({item.count})
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="where-location">Location</label>
        <select id="where-location" name="location" defaultValue={location} onChange={(event) => go({ city, location: event.currentTarget.value })}>
          <option value="">All locations</option>
          {locations.map((item) => (
            <option key={item.key} value={item.key}>
              {city ? item.name : `${item.name}, ${item.city}`} ({item.count})
            </option>
          ))}
        </select>
      </div>
      <noscript>
        <button type="submit" className="btn btn--gold">
          Apply
        </button>
      </noscript>
    </form>
  );
}

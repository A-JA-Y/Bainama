"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { COMPARE_MAX, comparePath } from "@/lib/compare";
import { removeFromCompare, setCompare, useCompare } from "@/lib/compare-store";

/** Makes the visitor's saved selection match the comparison they are looking at. */
export function CompareSync({ items }) {
  const key = JSON.stringify(items);
  useEffect(() => {
    setCompare(JSON.parse(key));
  }, [key]);
  return null;
}

/** /compare opened without a selection in its address: go to the one saved in this browser. */
export function CompareFromStore({ children }) {
  const list = useCompare();
  const router = useRouter();
  const target = list.length ? comparePath(list.map((item) => item.slug)) : "";
  useEffect(() => {
    if (target) router.replace(target);
  }, [target, router]);
  if (target) {
    return (
      <p className="muted" role="status">
        Opening your comparison…
      </p>
    );
  }
  return children;
}

/** Takes one project out of the comparison. */
export function RemoveFromCompare({ slug, name, slugs }) {
  return (
    <Link className="cmp-remove" href={comparePath(slugs.filter((item) => item !== slug))} replace scroll={false} aria-label={`Remove ${name} from comparison`} title="Remove" onClick={() => removeFromCompare(slug)}>
      <X size={15} aria-hidden="true" />
    </Link>
  );
}

/** A list of the other projects: choosing one adds it to the comparison. */
export function AddToCompare({ slugs, options, label = "Add a project" }) {
  const router = useRouter();
  if (slugs.length >= COMPARE_MAX || !options.length) return null;
  const cities = [...new Set(options.map((option) => option.city || "Other"))];
  return (
    <label className="cmp-add">
      <span>{label}</span>
      <select
        value=""
        onChange={(event) => {
          if (event.target.value) router.push(comparePath([...slugs, event.target.value]), { scroll: false });
        }}
      >
        <option value="">Choose a project…</option>
        {cities.map((city) => (
          <optgroup key={city} label={city}>
            {options
              .filter((option) => (option.city || "Other") === city)
              .map((option) => (
                <option key={option.slug} value={option.slug}>
                  {option.name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}

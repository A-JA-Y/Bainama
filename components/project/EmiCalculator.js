"use client";

import { useId, useState } from "react";
import { emi, formatInr } from "@/lib/format";

const RADIUS = 70;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function rupees(value) {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

export default function EmiCalculator({ defaultAmount = 2500000 }) {
  const id = useId();
  const [amount, setAmount] = useState(String(Math.round(defaultAmount)));
  const [rate, setRate] = useState("8.5");
  const [unit, setUnit] = useState("years");
  const [tenure, setTenure] = useState("20");

  const principal = Math.max(0, Number(amount) || 0);
  const months = unit === "years" ? (Number(tenure) || 0) * 12 : Number(tenure) || 0;
  const monthly = emi(principal, Number(rate) || 0, months);
  const total = monthly * months;
  const interest = Math.max(0, total - principal);
  const principalShare = total > 0 ? principal / total : 0;
  const max = unit === "years" ? 30 : 360;

  return (
    <div className="emi">
      <h2 className="emi__title">EMI calculator</h2>
      <div className="emi__inputs">
        <div className="field">
          <label htmlFor={`${id}-amount`}>Loan amount (₹)</label>
          <input id={`${id}-amount`} type="number" inputMode="numeric" min="0" step="10000" value={amount} onChange={(event) => setAmount(event.target.value)} />
          {principal > 0 ? <span className="field__hint">{formatInr(principal)}</span> : null}
        </div>
        <div className="field">
          <label htmlFor={`${id}-rate`}>Interest rate (% a year)</label>
          <input id={`${id}-rate`} type="number" inputMode="decimal" min="0" max="30" step="0.05" value={rate} onChange={(event) => setRate(event.target.value)} />
        </div>
        <div className="field">
          <span className="label" id={`${id}-tenure-label`}>
            Loan tenure
          </span>
          <div className="emi__unit" role="group" aria-labelledby={`${id}-tenure-label`}>
            {["years", "months"].map((value) => (
              <button
                key={value}
                type="button"
                className={unit === value ? "is-active" : ""}
                aria-pressed={unit === value}
                onClick={() => {
                  if (value === unit) return;
                  const current = Number(tenure) || 0;
                  setTenure(String(value === "months" ? current * 12 : Math.max(1, Math.round(current / 12))));
                  setUnit(value);
                }}
              >
                {value === "years" ? "Years" : "Months"}
              </button>
            ))}
          </div>
          <input
            type="range"
            min="1"
            max={max}
            value={Math.min(Number(tenure) || 1, max)}
            onChange={(event) => setTenure(event.target.value)}
            aria-label={`Loan tenure in ${unit}`}
          />
          <input type="number" inputMode="numeric" min="1" max={max} value={tenure} onChange={(event) => setTenure(event.target.value)} aria-label={`Loan tenure in ${unit}`} />
        </div>
      </div>
      <div className="emi__result">
        <div className="emi__summary" aria-live="polite">
          <p className="emi__summary-title">Loan summary</p>
          <dl>
            <div>
              <dt>Monthly EMI</dt>
              <dd>{rupees(monthly)}</dd>
            </div>
            <div>
              <dt>Total interest payable</dt>
              <dd>{rupees(interest)}</dd>
            </div>
            <div>
              <dt>Total of payments</dt>
              <dd>{rupees(total)}</dd>
            </div>
          </dl>
        </div>
        <figure className="emi__chart">
          <figcaption>Break-up of total payment</figcaption>
          <svg viewBox="0 0 180 180" role="img" aria-label={`Principal ${Math.round(principalShare * 100)}%, interest ${Math.round((1 - principalShare) * 100)}%`}>
            <circle cx="90" cy="90" r={RADIUS} fill="none" stroke="var(--gold-500)" strokeWidth="26" />
            <circle
              cx="90"
              cy="90"
              r={RADIUS}
              fill="none"
              stroke="var(--brand-700)"
              strokeWidth="26"
              strokeDasharray={`${principalShare * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
              transform="rotate(-90 90 90)"
            />
            <text x="90" y="86" textAnchor="middle" className="emi__chart-big">
              {Math.round(principalShare * 100)}%
            </text>
            <text x="90" y="106" textAnchor="middle" className="emi__chart-small">
              principal
            </text>
          </svg>
          <ul className="emi__legend">
            <li>
              <span className="swatch swatch--principal" /> Principal
            </li>
            <li>
              <span className="swatch swatch--interest" /> Interest
            </li>
          </ul>
        </figure>
      </div>
      <p className="field__hint">Indicative only. Your bank sets the final rate, fees and eligibility.</p>
    </div>
  );
}

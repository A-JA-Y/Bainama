/** Numbered accordion (first answer open), as on the reference project page. */
export default function FaqList({ faqs, numbered = false }) {
  if (!faqs?.length) return null;
  return (
    <div className={`faq${numbered ? " faq--numbered" : ""}`}>
      {faqs.map((faq, index) => (
        <details key={`${faq.q}-${index}`} open={numbered && index === 0}>
          <summary>
            {numbered ? <span className="faq__num">{String(index + 1).padStart(2, "0")}</span> : null}
            <span className="faq__q">{faq.q}</span>
          </summary>
          <p>{faq.a}</p>
        </details>
      ))}
    </div>
  );
}

import { Fragment } from "react";
import { descriptionBlocks } from "@/lib/listing-text";

/** A listing's description: paragraphs, with the sub-headings and lists its text marks (see lib/listing-text.js). */
export default function ListingDescription({ text }) {
  return descriptionBlocks(text).map((block, index) => {
    if (block.type === "heading") return <h3 key={index}>{block.text}</h3>;
    if (block.type === "list") {
      return (
        <ul key={index}>
          {block.items.map((item, position) => (
            <li key={position}>{item}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={index}>
        {block.lines.map((line, position) => (
          <Fragment key={position}>
            {position ? <br /> : null}
            {line}
          </Fragment>
        ))}
      </p>
    );
  });
}

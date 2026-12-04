import { BookOpen, Building2, Factory } from "lucide-react";
import Img from "@/components/site/Img";
import PhotoCredit from "@/components/site/PhotoCredit";

const ICONS = { industrial: Factory, guide: BookOpen, place: Building2 };

/**
 * Top of an area or guide card: the licensed photo with its credit (and an optional caption),
 * or, when there is no photo, a plain panel with an icon so every card in a grid keeps the same shape.
 */
export default function CardMedia({ photo, kind = "place", caption = "" }) {
  if (!photo) {
    const Icon = ICONS[kind] || Building2;
    return (
      <div className="area-card__media area-card__media--plain" aria-hidden="true">
        <Icon size={40} strokeWidth={1.4} />
      </div>
    );
  }
  return (
    <div className="area-card__media">
      <Img src={photo.src} alt="" fill sizes="(max-width: 640px) 90vw, 380px" quality={60} />
      {caption ? <span className="area-card__caption">{caption}</span> : null}
      <PhotoCredit photo={photo} className="area-card__credit" />
    </div>
  );
}

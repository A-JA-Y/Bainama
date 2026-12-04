import Image from "next/image";
import Link from "next/link";

export default function PropertyCard({ property }) {
  return (
    <article className="property-card">
      <Link href={`/property/${property.slug}`} aria-label={`View ${property.name}`}>
        <div className="property-image">
          <Image
            src={property.image}
            alt={`${property.name} residential project`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 850px) 50vw, 33vw"
            unoptimized
          />
          <span className="property-badge">{property.status}</span>
          <span className="favorite-button" aria-hidden="true">♡</span>
        </div>
      </Link>
      <div className="property-info">
        <p className="property-location">{property.location}</p>
        <Link href={`/property/${property.slug}`}><h3>{property.name}</h3></Link>
        <div className="property-meta">
          <span>{property.category}</span>
          <strong>{property.price}</strong>
        </div>
      </div>
    </article>
  );
}

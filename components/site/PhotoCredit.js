/** Attribution for a freely licensed photo (see data/content/photos.js). */
export default function PhotoCredit({ photo, className = "" }) {
  if (!photo) return null;
  return (
    <span className={`photo-credit ${className}`.trim()}>
      Photo:{" "}
      <a href={photo.source} target="_blank" rel="noopener noreferrer">
        {photo.author}
      </a>
      ,{" "}
      <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer license">
        {photo.license}
      </a>
    </span>
  );
}

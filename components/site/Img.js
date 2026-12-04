import Image from "next/image";

/**
 * next/image for our own files (optimised), served as-is for external URLs an
 * admin may paste, so no remote host has to be allow-listed.
 */
export default function Img({ src, alt = "", ...props }) {
  if (!src) return null;
  const remote = /^https?:\/\//i.test(src);
  return <Image src={src} alt={alt} unoptimized={remote} {...props} />;
}

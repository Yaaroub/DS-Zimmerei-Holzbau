import Image from "next/image";
import { imagePlaceholders } from "@/lib/imagePlaceholders";

export default function SmartImage({ src, alt, placeholder, blurDataURL, ...props }) {
  const preview = typeof src === "string" ? imagePlaceholders[src] : undefined;
  return (
    <Image
      src={src}
      alt={alt}
      placeholder={placeholder ?? (preview ? "blur" : "empty")}
      blurDataURL={blurDataURL ?? preview}
      {...props}
    />
  );
}

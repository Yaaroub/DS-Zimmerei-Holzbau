import Image from "@/components/SmartImage";

export default function AboutVisual({ priority = false }) {
  return (
    <figure className="editorial-portrait-image">
      <Image
        src="/dennis-steckel-werkstatt.webp"
        alt="Dennis Steckel bei der Arbeit in der Werkstatt"
        fill
        priority={priority}
        sizes="(max-width: 800px) 100vw, 50vw"
      />
      <figcaption>Dennis Steckel · Zimmerermeister</figcaption>
    </figure>
  );
}

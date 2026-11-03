import Image from "next/image";

const point = (angle, radius) => {
  const x = 50 + Math.cos(angle) * radius;
  const y = 50 + Math.sin(angle) * radius;
  return `${x.toFixed(2)},${y.toFixed(2)}`;
};

const bladePoints = Array.from({ length: 32 }, (_, index) => {
  const angle = (index * Math.PI * 2) / 32 - Math.PI / 2;
  return [point(angle, 27.4), point(angle + 0.045, 29.2), point(angle + 0.16, 27.4)];
}).flat().join(" ");

export default function AnimatedLogo({ src = "/ds-logo-128.webp", sizes = "72px", preload = false, label }) {
  return <div className="animated-logo" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
    <div className="animated-logo-wheel-window" aria-hidden="true">
      <svg className="animated-logo-wheel" viewBox="0 0 100 100" focusable="false" aria-hidden="true">
        <polygon points={bladePoints} fill="#fefefe" />
        <circle cx="50" cy="50" r="19.2" fill="none" stroke="#899189" strokeWidth="0.55" />
      </svg>
    </div>
    <Image className="animated-logo-top" src={src} alt="" fill sizes={sizes} preload={preload} />
  </div>;
}

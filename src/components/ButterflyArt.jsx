export default function ButterflyArt({ variant = "blue" }) {
  return (
    <span className={`butterfly-art is-${variant}`} aria-hidden="true">
      <span className="butterfly-art-wing" />
      <span className="butterfly-art-wing" />
      <span className="butterfly-art-body" />
    </span>
  );
}

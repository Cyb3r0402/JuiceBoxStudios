/** A picture taken in the game. Each one is stored in two widths under /images/ember. */
export default function GamePicture({ name, alt, className, sizes = "100vw", eager = false }: { name: string; alt: string; className?: string; sizes?: string; eager?: boolean }) {
  const src = `/images/ember/${name}`;
  return (
    <img
      src={`${src}.webp`}
      srcSet={`${src}-small.webp 960w, ${src}.webp 1920w`}
      sizes={sizes}
      alt={alt}
      width={1920}
      height={1080}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      className={className}
    />
  );
}

import Image from "next/image";
import Link from "next/link";

const TILES = [
  { href: "/tradies?trade=plumbing", file: "plumbing", label: "Plumbing", alt: "A plumber repairing a pipe under a kitchen sink" },
  { href: "/tradies?trade=electrical", file: "electrical", label: "Electrical", alt: "An electrician installing a wall switch" },
  { href: "/tradies?trade=building", file: "building", label: "Building", alt: "Builders working on a residential construction site" },
  { href: "/tradies?trade=carpentry", file: "carpentry", label: "Carpentry", alt: "A carpenter wearing safety glasses building a timber deck" },
  { href: "/tradies?trade=painting", file: "painting", label: "Painting", alt: "A painter rolling green paint onto a living room wall" },
  { href: "/tradies?trade=landscaping-pools", file: "landscaping", label: "Landscaping", alt: "Two landscapers planting shrubs in a residential garden" },
] as const;

export function HomeTradeTiles() {
  return (
    <section className="shell py-6" aria-labelledby="home-trade-tiles">
      <h2 id="home-trade-tiles" className="text-3xl">
        Browse trades
      </h2>
      <div className="grid-cards mt-4">
        {TILES.map((tile) => (
          <Link key={tile.href} href={tile.href} className="card overflow-hidden no-underline text-inherit">
            <Image
              src={`/home-photos/${tile.file}.webp`}
              alt={tile.alt}
              width={640}
              height={360}
              className="w-full h-36 object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
            <p className="p-4 font-semibold">{tile.label}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

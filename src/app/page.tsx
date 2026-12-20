import Link from "next/link";
import { TradieCard } from "@/components/TradieCard";
import { CategoryOptions } from "@/components/CategoryOptions";
import {
  AU_LAUNCH_REGIONS,
  CATEGORY_GROUPS,
  MARKETS,
  NDIS_SLUGS,
  TRADE_SLUGS,
  TRADES,
  TRAINING_SLUGS,
  WIDER_PROVIDER_SLUGS,
} from "@/lib/constants";
import { MARKETPLACE_DISCLAIMER, OPERATOR, SAMPLE_DATA_NOTICE } from "@/lib/entity";
import { listTradies, marketplaceCounts } from "@/lib/queries";

export default async function HomePage() {
  const [tradies, trainers, ndisProviders, widerProviders, counts] = await Promise.all([
    listTradies({ regions: [...AU_LAUNCH_REGIONS], trades: [...TRADE_SLUGS] }),
    listTradies({ regions: [...AU_LAUNCH_REGIONS], trades: [...TRAINING_SLUGS] }),
    listTradies({ regions: [...AU_LAUNCH_REGIONS], trades: [...NDIS_SLUGS] }),
    listTradies({ regions: [...AU_LAUNCH_REGIONS], trades: [...WIDER_PROVIDER_SLUGS] }),
    marketplaceCounts(),
  ]);
  const featured = tradies.slice(0, 6);
  const featuredTrainers = trainers.slice(0, 6);
  const featuredNdis = ndisProviders.slice(0, 6);
  const featuredWider = widerProviders.slice(0, 8);
  const laterMarkets = MARKETS.filter((market) => market.phase !== "nsw");

  return (
    <div>
      <section className="shell pt-10 pb-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-center">
        <div>
          <p className="badge badge-ok mb-4">Live global marketplace · NSW first</p>
          <h1 className="text-4xl md:text-6xl leading-[1.05]">
            Uber Tradies — lawful work, skills, and businesses, launched first in NSW
          </h1>
          <p className="mt-5 text-lg muted max-w-2xl leading-8">
            Post a job, compare quotes, and book a provider on the website or as an installed app. Anyone with a lawful
            skill, trade, profession, or business can list their details here, including nurses, doctors, engineers,
            insurance brokers, money brokers, lenders, NDIS providers, trainers, teachers, and tradespeople. Legal NDIS
            work can be listed for Australia. Default discovery stays
            Sydney, the Central Coast, and Newcastle. Live trading is also open across Australia, New Zealand, the United
            Kingdom, Canada, the United States, and listed world markets. Availability depends on the area and the job.
            Operated by {OPERATOR.legalName}.
          </p>
          <form action="/tradies" className="card mt-6 p-4 grid gap-3 md:grid-cols-3">
            <label className="field">
              <span>Category</span>
              <select className="input" name="trade" defaultValue="">
                <CategoryOptions includeAll />
              </select>
            </label>
            <label className="field">
              <span>Region</span>
              <select className="input" name="region" defaultValue="">
                <option value="">Sydney, Central Coast, Newcastle and wider NSW</option>
                {AU_LAUNCH_REGIONS.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-end">
              <button className="btn btn-primary w-full" type="submit">
                Search listings
              </button>
            </div>
          </form>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/jobs/new" className="btn btn-forest">
              Post a job
            </Link>
            <Link href="/register?role=provider" className="btn btn-ghost">
              List your skill or business
            </Link>
            <Link href="/markets" className="btn btn-ghost">
              Browse markets
            </Link>
            <Link href="/secretary" className="btn btn-ghost">
              Ask the secretary
            </Link>
            <Link href="/payments" className="btn btn-ghost">
              Payments
            </Link>
            <Link href="/pathways" className="btn btn-ghost">
              NSW Pathways
            </Link>
          </div>
        </div>
        <div className="card panel-forest p-6">
          <p className="text-sm uppercase tracking-wide opacity-80">Marketplace snapshot</p>
          <div className="mt-5 grid grid-cols-2 gap-4">
            <Stat label="Listed providers" value={counts.tradies} />
            <Stat label="Open jobs" value={counts.openJobs} />
            <Stat label="Active quotes" value={counts.activeQuotes} />
            <Stat label="Bookings" value={counts.bookings} />
          </div>
          <p className="mt-6 text-sm leading-6 opacity-90">
            Counts include labelled sample records and live marketplace activity across opened markets. Default discovery
            shows NSW listings. Verification statuses are operator document checks only.
          </p>
        </div>
      </section>

      <section className="shell py-8">
        <div className="notice">
          {SAMPLE_DATA_NOTICE} {MARKETPLACE_DISCLAIMER} The Customer and Tradie buttons open those demos. Operator tools
          stay limited to the signed-in administrator of {OPERATOR.legalName}.
        </div>
      </section>

      <section className="shell py-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">Opened after NSW</h2>
            <p className="muted mt-1">
              Australia, New Zealand, the United Kingdom, Canada, the United States, and listed world markets.
            </p>
          </div>
          <Link href="/markets" className="btn btn-ghost">
            All markets
          </Link>
        </div>
        <div className="grid-cards">
          {laterMarkets.map((market) => (
            <Link
              key={market.region}
              href={`/tradies?region=${encodeURIComponent(market.region)}`}
              className="card p-5 no-underline"
            >
              <p className="text-sm font-semibold text-[var(--copper)]">
                {market.country} · {market.currency}
              </p>
              <h3 className="text-xl mt-1">{market.region}</h3>
              <p className="muted text-sm mt-2">{market.blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell py-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">Browse by category</h2>
            <p className="muted mt-1">
              Trades, training, health, engineering, professional services, insurance, broking, lending, and other lawful
              businesses, starting in NSW.
            </p>
          </div>
          <Link href="/categories" className="btn btn-ghost">
            Full directory
          </Link>
        </div>
        <div className="grid-cards">
          {CATEGORY_GROUPS.map((group) => (
            <Link key={group.id} href={`/categories#${group.id}`} className="card p-5 no-underline">
              <h3 className="text-xl">{group.label}</h3>
              <p className="muted text-sm mt-2">
                {TRADES.filter((trade) => trade.group === group.id)
                  .slice(0, 4)
                  .map((trade) => trade.name)
                  .join(", ")}
                {TRADES.filter((trade) => trade.group === group.id).length > 4 ? ", and more" : ""}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">Featured tradies</h2>
            <p className="muted mt-1">Sydney, Central Coast, Newcastle and wider NSW. Sample listings are labelled.</p>
          </div>
          <Link href="/tradies" className="btn btn-ghost">
            See NSW tradies
          </Link>
        </div>
        <div className="grid-cards">
          {featured.map((tradie) => (
            <TradieCard key={tradie.id} tradie={tradie} />
          ))}
        </div>
      </section>

      <section className="shell py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">Trainers and educators</h2>
            <p className="muted mt-1">
              Nurse educators, trade teachers, classroom teachers, English language teachers, tutors, and other trainers.
              Sample listings are labelled.
            </p>
          </div>
          <Link href="/tradies?trade=english-teaching" className="btn btn-ghost">
            See English teachers
          </Link>
        </div>
        <div className="grid-cards">
          {featuredTrainers.length === 0 ? (
            <p className="muted">No trainer or educator listings are showing for NSW yet. Providers can register and publish a profile.</p>
          ) : null}
          {featuredTrainers.map((tradie) => (
            <TradieCard key={tradie.id} tradie={tradie} />
          ))}
        </div>
      </section>

      <section className="shell py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">NDIS and disability support</h2>
            <p className="muted mt-1">
              Legal NDIS support work, support coordination, plan management, and NDIS allied health. Sample listings are
              labelled. Providers remain responsible for NDIS registration and worker screening where those are required.
            </p>
          </div>
          <Link href="/tradies?trade=ndis-support" className="btn btn-ghost">
            See NDIS support
          </Link>
        </div>
        <div className="grid-cards">
          {featuredNdis.length === 0 ? (
            <p className="muted">No NDIS listings are showing for NSW yet. Providers can register and publish a profile.</p>
          ) : null}
          {featuredNdis.map((tradie) => (
            <TradieCard key={tradie.id} tradie={tradie} />
          ))}
        </div>
      </section>

      <section className="shell py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">Health, engineering, finance, and business</h2>
            <p className="muted mt-1">
              Nurses, doctors, engineers, insurance brokers, money brokers, lenders, and other lawful professions and
              businesses. Sample listings are labelled.
            </p>
          </div>
          <Link href="/tradies?trade=nursing" className="btn btn-ghost">
            See nurses
          </Link>
        </div>
        <div className="grid-cards">
          {featuredWider.length === 0 ? (
            <p className="muted">No wider profession or business listings are showing for NSW yet. Providers can register and publish a profile.</p>
          ) : null}
          {featuredWider.map((tradie) => (
            <TradieCard key={tradie.id} tradie={tradie} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-3xl display">{value}</p>
      <p className="text-sm opacity-80">{label}</p>
    </div>
  );
}

import Link from "next/link";
import { TradieCard } from "@/components/TradieCard";
import { CategoryOptions } from "@/components/CategoryOptions";
import { LaunchRoadmap } from "@/components/LaunchRoadmap";
import {
  AU_LAUNCH_REGIONS,
  AUSTRALIAN_REGIONS,
  AUSTRALIAN_STATES,
  CATEGORY_GROUPS,
  LIVE_REGIONS,
  NDIS_SLUGS,
  NEW_ZEALAND_REGIONS,
  UNITED_KINGDOM_REGIONS,
  TRADE_SLUGS,
  TRADES,
  TRAINING_SLUGS,
  WIDER_AUSTRALIA_REGIONS,
  WIDER_PROVIDER_SLUGS,
  marketsForPhase,
} from "@/lib/constants";
import { LICENSING_CAVEAT, MARKETPLACE_DISCLAIMER, OPERATOR, SAMPLE_DATA_NOTICE } from "@/lib/entity";
import { READINESS_PILLARS } from "@/lib/readiness";
import { listTradies, marketplaceCounts } from "@/lib/queries";
import type { TradieCard as TradieCardData } from "@/lib/types";

export default async function HomePage() {
  const [nswTradies, trainers, ndisProviders, widerProviders, interstate, newZealand, unitedKingdom, counts] =
    await Promise.all([
      listTradies({ regions: [...AU_LAUNCH_REGIONS], trades: [...TRADE_SLUGS] }),
      listTradies({ regions: [...LIVE_REGIONS], trades: [...TRAINING_SLUGS] }),
      listTradies({ regions: [...AUSTRALIAN_REGIONS], trades: [...NDIS_SLUGS] }),
      listTradies({ regions: [...LIVE_REGIONS], trades: [...WIDER_PROVIDER_SLUGS] }),
      listTradies({ regions: [...WIDER_AUSTRALIA_REGIONS] }),
      listTradies({ regions: [...NEW_ZEALAND_REGIONS] }),
      listTradies({ regions: [...UNITED_KINGDOM_REGIONS] }),
      marketplaceCounts(),
    ]);
  const featuredNsw = nswTradies.slice(0, 6);
  const featuredInterstate = representativeInterstate(interstate);
  const featuredNewZealand = representativeNewZealand(newZealand);
  const featuredUnitedKingdom = representativeUnitedKingdom(unitedKingdom);
  const shownAfterInterstate = new Set(
    [...featuredNsw, ...featuredInterstate, ...featuredNewZealand, ...featuredUnitedKingdom].map((tradie) => tradie.id),
  );
  const featuredTrainers = trainers.filter((tradie) => !shownAfterInterstate.has(tradie.id)).slice(0, 6);
  const shownAfterTrainers = new Set([...shownAfterInterstate, ...featuredTrainers.map((tradie) => tradie.id)]);
  const featuredNdis = ndisProviders.filter((tradie) => !shownAfterTrainers.has(tradie.id)).slice(0, 6);
  const shownAfterNdis = new Set([...shownAfterTrainers, ...featuredNdis.map((tradie) => tradie.id)]);
  const featuredWider = widerProviders.filter((tradie) => !shownAfterNdis.has(tradie.id)).slice(0, 8);

  return (
    <div>
      <section className="shell pt-10 pb-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-center">
        <div>
          <p className="badge badge-ok mb-4">Live now · Australia, New Zealand & United Kingdom</p>
          <h1 className="text-4xl md:text-6xl leading-[1.05]">
            Uber Tradies — lawful work, skills, and businesses across Australia, New Zealand, and the United Kingdom
          </h1>
          <p className="mt-5 text-lg muted max-w-2xl leading-8">
            Post a job, compare quotes, and book a provider on the website or as an installed app. Anyone with a lawful
            skill, trade, profession, or business can list their details here, including nurses, doctors, engineers,
            insurance brokers, money brokers, lenders, NDIS providers, trainers, teachers, and tradespeople. Legal NDIS
            work can be listed for Australia. Live trading now covers Australia (NSW, VIC, QLD, WA, SA, TAS, ACT, and
            NT), New Zealand (Auckland, Wellington, Christchurch, Hamilton, Tauranga, Queenstown, and Dunedin), and the
            United Kingdom (London, Manchester, Birmingham, Edinburgh, Glasgow, Cardiff, and Belfast), with strong
            Sydney, Central Coast, and Newcastle representation. Australian quotes use AUD. New Zealand quotes use NZD.
            United Kingdom quotes use GBP. Availability depends on the area and the job. Operated by {OPERATOR.legalName}.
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
                <option value="">Australia, New Zealand, and the United Kingdom</option>
                {LIVE_REGIONS.map((region) => (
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
            <Link href="/readiness" className="btn btn-ghost">
              Readiness & Pathways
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
            Counts include labelled sample records and live marketplace activity. Default discovery shows Australia, New
            Zealand, and United Kingdom listings. Held later-market samples stay labelled and are not live trading.
            Verification statuses are operator document checks only.
          </p>
        </div>
      </section>

      <section className="shell py-8">
        <div className="notice">
          {SAMPLE_DATA_NOTICE} {MARKETPLACE_DISCLAIMER} {LICENSING_CAVEAT} The Customer and Tradie buttons open those
          demos. Operator tools stay limited to the signed-in administrator of {OPERATOR.legalName}.
        </div>
      </section>

      <section className="shell py-6">
        <h2 className="text-3xl">Expansion roadmap</h2>
        <p className="muted mt-1 mb-5">
          Live now: Australia & New Zealand. Live now: United Kingdom. Next: Global.
        </p>
        <LaunchRoadmap />
      </section>

      <section className="shell py-6">
        <div className="card p-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr] items-center">
          <div>
            <p className="text-sm font-semibold text-[var(--copper)]">Readiness & Pathways</p>
            <h2 className="text-3xl mt-1">Work is local. Capability is global.</h2>
            <p className="muted mt-2 leading-7">
              Clarify the exact task, scope, location or jurisdiction, and safety questions before you commit. Use the
              private 8-point readiness snapshot, then browse live Australia, New Zealand, and United Kingdom listings.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link href="/readiness" className="btn btn-primary">
              Open Readiness & Pathways
            </Link>
            <Link href="/pathways" className="btn btn-ghost">
              Official sources
            </Link>
          </div>
        </div>
      </section>

      <section className="shell py-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">Australia-wide markets</h2>
            <p className="muted mt-1">
              Live job requests, quotes, and bookings across all eight states and territories.
            </p>
          </div>
          <Link href="/markets" className="btn btn-ghost">
            All markets
          </Link>
        </div>
        <div className="grid-cards">
          {AUSTRALIAN_STATES.map((state) => (
            <Link
              key={state.code}
              href={`/tradies?state=${encodeURIComponent(state.code)}`}
              className="card p-5 no-underline"
            >
              <p className="text-sm font-semibold text-[var(--copper)]">{state.code} · AUD</p>
              <h3 className="text-xl mt-1">{state.name}</h3>
              <p className="muted text-sm mt-2">Live Australian market for job requests, quotes, and bookings.</p>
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
              businesses across Australia, New Zealand, and the United Kingdom.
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
        <div className="grid-cards mt-4">
          {READINESS_PILLARS.map((pillar) => (
            <Link key={pillar.id} href={`/readiness`} className="card p-5 no-underline">
              <h3 className="text-xl">{pillar.title}</h3>
              <p className="muted text-sm mt-2">{pillar.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">NSW tradies</h2>
            <p className="muted mt-1">Sydney, Central Coast, Newcastle and wider NSW. Sample listings are labelled.</p>
          </div>
          <Link href="/tradies?state=NSW" className="btn btn-ghost">
            See NSW tradies
          </Link>
        </div>
        <div className="grid-cards">
          {featuredNsw.map((tradie) => (
            <TradieCard key={tradie.id} tradie={tradie} />
          ))}
        </div>
      </section>

      <section className="shell py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">Interstate starter coverage</h2>
            <p className="muted mt-1">
              Melbourne, Brisbane, Perth, Adelaide, Hobart, Canberra, Darwin, and wider Australia. Sample listings are
              labelled.
            </p>
          </div>
          <Link href="/tradies?region=Melbourne" className="btn btn-ghost">
            See Melbourne
          </Link>
        </div>
        <div className="grid-cards">
          {featuredInterstate.map((tradie) => (
            <TradieCard key={tradie.id} tradie={tradie} />
          ))}
        </div>
      </section>

      <section className="shell py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">New Zealand starter coverage</h2>
            <p className="muted mt-1">
              Auckland, Wellington, Christchurch, Hamilton, Tauranga, Queenstown, Dunedin, and wider New Zealand. Sample
              listings are labelled. Confirm LBP, EWRB, PGDB, and WorkSafe New Zealand requirements yourself.
            </p>
          </div>
          <Link href="/tradies?country=New%20Zealand" className="btn btn-ghost">
            See New Zealand
          </Link>
        </div>
        <div className="grid-cards">
          {featuredNewZealand.map((tradie) => (
            <TradieCard key={tradie.id} tradie={tradie} />
          ))}
        </div>
      </section>

      <section className="shell py-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">New Zealand markets</h2>
            <p className="muted mt-1">Live job requests, quotes, and bookings. Quotes use NZD.</p>
          </div>
          <Link href="/markets" className="btn btn-ghost">
            All markets
          </Link>
        </div>
        <div className="grid-cards">
          {marketsForPhase("new_zealand").map((market) => (
            <Link
              key={market.region}
              href={`/tradies?region=${encodeURIComponent(market.region)}`}
              className="card p-5 no-underline"
            >
              <p className="text-sm font-semibold text-[var(--copper)]">NZ · NZD</p>
              <h3 className="text-xl mt-1">{market.region}</h3>
              <p className="muted text-sm mt-2">{market.blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">United Kingdom starter coverage</h2>
            <p className="muted mt-1">
              London, Manchester, Birmingham, Edinburgh, Glasgow, Cardiff, Belfast, and wider United Kingdom. Sample
              listings are labelled. Confirm Gas Safe, competent person scheme, HSE, and CSCS requirements yourself.
            </p>
          </div>
          <Link href="/tradies?country=United%20Kingdom" className="btn btn-ghost">
            See United Kingdom
          </Link>
        </div>
        <div className="grid-cards">
          {featuredUnitedKingdom.map((tradie) => (
            <TradieCard key={tradie.id} tradie={tradie} />
          ))}
        </div>
      </section>

      <section className="shell py-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">United Kingdom markets</h2>
            <p className="muted mt-1">Live job requests, quotes, and bookings. Quotes use GBP.</p>
          </div>
          <Link href="/markets" className="btn btn-ghost">
            All markets
          </Link>
        </div>
        <div className="grid-cards">
          {marketsForPhase("united_kingdom").map((market) => (
            <Link
              key={market.region}
              href={`/tradies?region=${encodeURIComponent(market.region)}`}
              className="card p-5 no-underline"
            >
              <p className="text-sm font-semibold text-[var(--copper)]">UK · GBP</p>
              <h3 className="text-xl mt-1">{market.region}</h3>
              <p className="muted text-sm mt-2">{market.blurb}</p>
            </Link>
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
            <p className="muted">
              No trainer or educator listings are showing yet. Providers can register and publish a profile.
            </p>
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
            <p className="muted">No NDIS listings are showing yet. Providers can register and publish a profile.</p>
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
            <p className="muted">
              No wider profession or business listings are showing yet. Providers can register and publish a profile.
            </p>
          ) : null}
          {featuredWider.map((tradie) => (
            <TradieCard key={tradie.id} tradie={tradie} />
          ))}
        </div>
      </section>
    </div>
  );
}

function representativeInterstate(tradies: TradieCardData[]) {
  const preferred = ["Melbourne", "Brisbane", "Perth", "Adelaide", "Hobart", "Canberra", "Darwin", "Gold Coast"];
  const picked: typeof tradies = [];
  const seen = new Set<string>();
  for (const region of preferred) {
    const match = tradies.find((tradie) => tradie.regions.includes(region) && !seen.has(tradie.id));
    if (match) {
      picked.push(match);
      seen.add(match.id);
    }
  }
  return picked;
}

function representativeNewZealand(tradies: TradieCardData[]) {
  const preferred = ["Auckland", "Wellington", "Christchurch", "Hamilton", "Tauranga", "Queenstown", "Dunedin"];
  const picked: typeof tradies = [];
  const seen = new Set<string>();
  for (const region of preferred) {
    const match = tradies.find((tradie) => tradie.regions.includes(region) && !seen.has(tradie.id));
    if (match) {
      picked.push(match);
      seen.add(match.id);
    }
  }
  return picked;
}

function representativeUnitedKingdom(tradies: TradieCardData[]) {
  const preferred = ["London", "Manchester", "Birmingham", "Edinburgh", "Glasgow", "Cardiff", "Belfast"];
  const picked: typeof tradies = [];
  const seen = new Set<string>();
  for (const region of preferred) {
    const match = tradies.find((tradie) => tradie.regions.includes(region) && !seen.has(tradie.id));
    if (match) {
      picked.push(match);
      seen.add(match.id);
    }
  }
  return picked;
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-3xl display">{value}</p>
      <p className="text-sm opacity-80">{label}</p>
    </div>
  );
}

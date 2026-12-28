type BrandMarkProps = {
  prominent?: boolean;
};

export function BrandMark({ prominent = false }: BrandMarkProps) {
  return (
    <span className={`brand-lockup${prominent ? " brand-lockup-home" : ""}`}>
      {prominent ? <GoldCrown /> : null}
      <span
        className={`brand-mark inline-flex shrink-0 items-center justify-center rounded-xl bg-[var(--ink)] font-bold text-[var(--copper)] ${
          prominent ? "h-12 w-12 text-[1.05rem] sm:h-14 sm:w-14 sm:text-lg" : "h-11 w-11"
        }`}
      >
        UT
      </span>
    </span>
  );
}

function GoldCrown() {
  return (
    <svg
      className="brand-crown"
      viewBox="0 0 36 20"
      aria-hidden="true"
      focusable="false"
      overflow="visible"
    >
      <path
        d="M3.4 15.1 5.6 6.2 12.1 11.4 18 3.1 23.9 11.4 30.4 6.2 32.6 15.1Z"
        fill="#E4B63A"
        stroke="#B8860B"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <rect x="3.2" y="14.4" width="29.6" height="3.6" rx="1.2" fill="#F0C94C" stroke="#B8860B" strokeWidth="0.7" />
      <circle cx="5.6" cy="6" r="1.45" fill="#F7D56A" stroke="#B8860B" strokeWidth="0.55" />
      <circle cx="18" cy="3" r="1.6" fill="#F7D56A" stroke="#B8860B" strokeWidth="0.55" />
      <circle cx="30.4" cy="6" r="1.45" fill="#F7D56A" stroke="#B8860B" strokeWidth="0.55" />
    </svg>
  );
}

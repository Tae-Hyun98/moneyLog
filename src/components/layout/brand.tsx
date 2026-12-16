import Link from "next/link";

export function Brand() {
  return (
    <Link href="/" className="inline-flex items-center gap-2 text-[21px] font-bold tracking-[-.045em]">
      <svg width="30" height="26" viewBox="0 0 30 26" fill="none" aria-hidden="true" className="text-primary">
        <path d="M2 23V5l8 9 8-9v18" stroke="currentColor" strokeWidth="4" strokeLinejoin="round"/>
        <path d="M25 3v20" stroke="currentColor" strokeWidth="4"/>
      </svg>
      MoneyLog
    </Link>
  );
}

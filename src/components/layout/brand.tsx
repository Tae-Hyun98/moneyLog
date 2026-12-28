import Link from "next/link";

export function Brand() {
  return (
    <Link href="/" className="inline-flex items-center gap-2 text-[21px] font-bold tracking-[-.045em]">
      <svg width="31" height="31" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect width="48" height="48" rx="13" fill="#2056c6"/>
        <path d="M9 15l7 19 8-16 8 16 5-13" stroke="white" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M36 6l1.8 5.2L43 13l-5.2 1.8L36 20l-1.8-5.2L29 13l5.2-1.8Z" fill="#9eeaff"/>
      </svg>
      WonSnap <span className="rounded-lg bg-accent px-2 py-1 text-xs font-bold tracking-normal text-primary">2.0</span>
    </Link>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <section className="velvet relative isolate flex min-h-[70vh] items-center justify-center px-5 py-20 text-center text-[#FFF9F0]">
      <div className="mx-auto max-w-xl">
        <p className="label text-[#D5B77C]">A little detour</p>
        <h1 className="font-editorial mt-5 text-6xl">Page not found.</h1>
        <p className="mt-5 leading-7 text-[#FFF9F0]/70">
          This page may have moved, or the link may be incorrect.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex min-h-12 items-center justify-center border border-[#D5B77C] px-6 text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0]"
        >
          Return home
        </Link>
      </div>
    </section>
  );
}

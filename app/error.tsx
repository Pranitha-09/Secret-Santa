"use client";

import Link from "next/link";

export default function ErrorPage({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <section className="velvet relative isolate flex min-h-[70vh] items-center justify-center px-5 py-20 text-center text-[#FFF9F0]">
      <div className="mx-auto max-w-xl">
        <p className="label text-[#D5B77C]">A brief interruption</p>
        <h1 className="font-editorial mt-5 text-5xl">Something went wrong.</h1>
        <p className="mt-5 leading-7 text-[#FFF9F0]/70">
          Please try again. Your account and event data have not been changed by
          this page error.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={retry}
            className="min-h-12 bg-[#D5B77C] px-6 text-xs font-bold uppercase tracking-[0.12em] text-[#421522]"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center border border-[#FFF9F0]/40 px-6 text-xs font-bold uppercase tracking-[0.12em]"
          >
            Return home
          </Link>
        </div>
      </div>
    </section>
  );
}

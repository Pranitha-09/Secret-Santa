"use client";

import { useRouter } from "next/navigation";

export default function GlobalError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const router = useRouter();

  return (
    <html lang="en">
      <body
        style={{
          alignItems: "center",
          background: "#421522",
          color: "#fff9f0",
          display: "flex",
          fontFamily: "Arial, sans-serif",
          justifyContent: "center",
          minHeight: "100vh",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <main style={{ maxWidth: "540px" }}>
          <p style={{ color: "#d5b77c", letterSpacing: ".2em", textTransform: "uppercase" }}>
            Secret Santa 2026
          </p>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: "2.75rem" }}>
            Something went wrong.
          </h1>
          <p style={{ lineHeight: 1.7, opacity: 0.75 }}>
            Please try again, or return to the home page.
          </p>
          <button
            type="button"
            onClick={retry}
            style={{
              background: "#d5b77c",
              border: 0,
              color: "#421522",
              cursor: "pointer",
              fontWeight: 700,
              margin: "16px 8px 0",
              minHeight: "48px",
              padding: "0 24px",
            }}
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => router.replace("/")}
            style={{
              border: "1px solid rgba(255,249,240,.5)",
              color: "#fff9f0",
              background: "transparent",
              cursor: "pointer",
              margin: "16px 8px 0",
              minHeight: "48px",
              padding: "0 24px",
            }}
          >
            Return home
          </button>
        </main>
      </body>
    </html>
  );
}

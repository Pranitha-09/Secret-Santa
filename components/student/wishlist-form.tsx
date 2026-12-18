"use client";

import { useEffect, useRef, useState } from "react";
import { Save } from "lucide-react";
import type { WishlistContent } from "@/lib/validation/wishlists";

type WishlistField = keyof WishlistContent;
type WishlistFieldErrors = Partial<Record<WishlistField, string>>;

type WishlistApiResponse = {
  ok: boolean;
  data?: { wishlist: WishlistContent | null };
  error?: {
    message?: string;
    fields?: Partial<Record<WishlistField, string[]>>;
  };
};

const emptyWishlist: WishlistContent = {
  giftIdeas: [],
  thingsILove: "",
  thingsToAvoid: "",
  additionalNote: "",
};

export function WishlistForm() {
  const [wishlist, setWishlist] = useState(emptyWishlist);
  const [savedWishlist, setSavedWishlist] = useState(emptyWishlist);
  const [hasWishlist, setHasWishlist] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<WishlistFieldErrors>({});
  const savingRef = useRef(false);
  const normalizedWishlist = (value: WishlistContent) => ({
    ...value,
    giftIdeas: Array.from({ length: 5 }, (_, index) => value.giftIdeas[index] ?? ""),
  });
  const isDirty =
    JSON.stringify(normalizedWishlist(wishlist)) !==
    JSON.stringify(normalizedWishlist(savedWishlist));

  useEffect(() => {
    const controller = new AbortController();

    async function loadWishlist() {
      try {
        const response = await fetch("/api/student/wishlist", {
          signal: controller.signal,
        });
        const payload: WishlistApiResponse = await response.json();
        if (!response.ok || !payload.ok || !payload.data) {
          throw new Error(payload.error?.message ?? "Could not load your wishlist.");
        }
        setWishlist(payload.data.wishlist ?? emptyWishlist);
        setSavedWishlist(payload.data.wishlist ?? emptyWishlist);
        setHasWishlist(payload.data.wishlist !== null);
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(loadError instanceof Error ? loadError.message : "Could not load your wishlist.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadWishlist();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!isDirty || saving) return;

    function warnBeforeLeaving(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [isDirty, saving]);

  function updateGiftIdea(index: number, value: string) {
    setWishlist((current) => {
      const giftIdeas = Array.from({ length: 5 }, (_, ideaIndex) =>
        current.giftIdeas[ideaIndex] ?? "",
      );
      giftIdeas[index] = value;
      return { ...current, giftIdeas };
    });
    setFieldErrors((current) => ({ ...current, giftIdeas: undefined }));
    setMessage("");
  }

  async function saveWishlist(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setError("");
    setMessage("");
    setFieldErrors({});

    try {
      const response = await fetch("/api/student/wishlist", {
        method: hasWishlist ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(wishlist),
      });
      const payload: WishlistApiResponse = await response.json();
      if (!response.ok || !payload.ok || !payload.data?.wishlist) {
        if (payload.error?.fields) {
          setFieldErrors(
            Object.fromEntries(
              Object.entries(payload.error.fields).map(([field, messages]) => [
                field,
                messages?.[0],
              ]),
            ) as WishlistFieldErrors,
          );
        }
        throw new Error(payload.error?.message ?? "Could not save your wishlist.");
      }
      setWishlist(payload.data.wishlist);
      setSavedWishlist(payload.data.wishlist);
      setHasWishlist(true);
      setMessage("Your wishlist has been saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save your wishlist.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  function cancelEdits() {
    if (!window.confirm("Discard your unsaved wishlist changes?")) return;
    setWishlist(savedWishlist);
    setFieldErrors({});
    setError("");
    setMessage("");
  }

  return (
    <form onSubmit={saveWishlist} className="mt-8 border border-[#421522]/12 bg-[#FFF9F0] p-5 shadow-[0_16px_45px_rgba(84,27,42,.06)] sm:p-8">
      <fieldset disabled={loading || saving} className="space-y-8 disabled:opacity-70">
        <legend className="sr-only">Secret Santa wishlist</legend>
        <section>
          <h2 className="font-editorial text-3xl text-[#421522]">Gift ideas</h2>
          <p className="mt-2 text-sm leading-6 text-[#18212B]/60">
            Add up to five ideas. Leave any suggestion blank to skip it.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 5 }, (_, index) => (
              <label key={index} className="block text-sm font-medium text-[#421522]">
                Gift idea {index + 1} <span className="font-normal text-[#18212B]/45">(optional)</span>
                <input
                  type="text"
                  maxLength={160}
                  value={wishlist.giftIdeas[index] ?? ""}
                  onChange={(event) => updateGiftIdea(index, event.target.value)}
                  aria-invalid={Boolean(fieldErrors.giftIdeas)}
                  aria-describedby={fieldErrors.giftIdeas ? "gift-ideas-error" : undefined}
                  placeholder={index === 0 ? "A book, a cozy scarf…" : "Another idea"}
                  className="mt-2 min-h-12 w-full border border-[#421522]/15 bg-white px-4 text-base text-[#18212B] outline-none transition focus:border-[#A9874F] focus:ring-2 focus:ring-[#D5B77C]/35"
                />
              </label>
            ))}
          </div>
          {fieldErrors.giftIdeas && (
            <p id="gift-ideas-error" className="mt-3 text-sm text-[#762D39]">
              {fieldErrors.giftIdeas}
            </p>
          )}
        </section>

        <label className="block text-sm font-medium text-[#421522]">
          Things I love
          <span className="mt-1 block font-normal text-[#18212B]/55">
            Hobbies, favourite colours, interests, or categories.
          </span>
          <textarea
            maxLength={1000}
            rows={4}
            value={wishlist.thingsILove}
            aria-invalid={Boolean(fieldErrors.thingsILove)}
            aria-describedby={fieldErrors.thingsILove ? "things-i-love-error" : undefined}
            onChange={(event) => {
              setWishlist((current) => ({ ...current, thingsILove: event.target.value }));
              setFieldErrors((current) => ({ ...current, thingsILove: undefined }));
              setMessage("");
            }}
            placeholder="I enjoy reading, soft pastel colours, and handmade stationery…"
            className="mt-3 w-full resize-y border border-[#421522]/15 bg-white px-4 py-3 text-base leading-6 text-[#18212B] outline-none transition focus:border-[#A9874F] focus:ring-2 focus:ring-[#D5B77C]/35"
          />
          {fieldErrors.thingsILove && (
            <span id="things-i-love-error" className="mt-2 block text-sm text-[#762D39]">
              {fieldErrors.thingsILove}
            </span>
          )}
        </label>

        <label className="block text-sm font-medium text-[#421522]">
          Things I would prefer to avoid
          <span className="mt-1 block font-normal text-[#18212B]/55">
            Mention products or categories that are not a good fit.
          </span>
          <textarea
            maxLength={1000}
            rows={3}
            value={wishlist.thingsToAvoid}
            aria-invalid={Boolean(fieldErrors.thingsToAvoid)}
            aria-describedby={fieldErrors.thingsToAvoid ? "things-to-avoid-error" : undefined}
            onChange={(event) => {
              setWishlist((current) => ({ ...current, thingsToAvoid: event.target.value }));
              setFieldErrors((current) => ({ ...current, thingsToAvoid: undefined }));
              setMessage("");
            }}
            placeholder="For example, strongly scented products…"
            className="mt-3 w-full resize-y border border-[#421522]/15 bg-white px-4 py-3 text-base leading-6 text-[#18212B] outline-none transition focus:border-[#A9874F] focus:ring-2 focus:ring-[#D5B77C]/35"
          />
          {fieldErrors.thingsToAvoid && (
            <span id="things-to-avoid-error" className="mt-2 block text-sm text-[#762D39]">
              {fieldErrors.thingsToAvoid}
            </span>
          )}
        </label>

        <label className="block text-sm font-medium text-[#421522]">
          A note for your Secret Santa <span className="font-normal text-[#18212B]/45">(optional)</span>
          <textarea
            maxLength={500}
            rows={3}
            value={wishlist.additionalNote}
            aria-invalid={Boolean(fieldErrors.additionalNote)}
            aria-describedby={fieldErrors.additionalNote ? "additional-note-error" : undefined}
            onChange={(event) => {
              setWishlist((current) => ({ ...current, additionalNote: event.target.value }));
              setFieldErrors((current) => ({ ...current, additionalNote: undefined }));
              setMessage("");
            }}
            placeholder="Anything else you would like them to know…"
            className="mt-3 w-full resize-y border border-[#421522]/15 bg-white px-4 py-3 text-base leading-6 text-[#18212B] outline-none transition focus:border-[#A9874F] focus:ring-2 focus:ring-[#D5B77C]/35"
          />
          {fieldErrors.additionalNote && (
            <span id="additional-note-error" className="mt-2 block text-sm text-[#762D39]">
              {fieldErrors.additionalNote}
            </span>
          )}
        </label>
      </fieldset>

      {error && <p role="alert" className="mt-6 border-l-2 border-[#762D39] bg-[#F4EADF] px-4 py-3 text-sm text-[#762D39]">{error}</p>}
      {message && <p role="status" className="mt-6 border-l-2 border-[#142D27] bg-[#F4EADF] px-4 py-3 text-sm text-[#142D27]">{message}</p>}
      <button
        type="submit"
        disabled={loading || saving}
        className="mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[#421522] px-6 text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0] transition hover:bg-[#762D39] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        <Save size={16} aria-hidden="true" />
        {loading ? "Loading wishlist…" : saving ? "Saving…" : "Save Wishlist"}
      </button>
      {hasWishlist && isDirty && !saving && (
        <button
          type="button"
          onClick={cancelEdits}
          className="mt-8 min-h-12 w-full border border-[#421522]/25 px-6 text-xs font-bold uppercase tracking-[0.12em] text-[#421522] transition hover:border-[#A9874F] sm:ml-3 sm:mt-0 sm:w-auto"
        >
          Cancel edits
        </button>
      )}
    </form>
  );
}

import { CcIcon } from "./CcIcon";
import { useCommandCenter } from "./CommandCenterContext";

/* Search field inside the page on phones and tablets. Desktop uses the one in the top bar. */
export function MobileSearch({ placeholder }: { placeholder: string }) {
  const { query, setQuery } = useCommandCenter();
  return (
    <label className="relative mb-4 block lg:hidden">
      <span className="sr-only">{placeholder}</span>
      <CcIcon
        name="search"
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        className="min-h-11 w-full rounded-full border border-transparent bg-[#1d1a14] pr-4 pl-11 text-sm text-cream placeholder:text-muted focus:border-gold focus:outline-none"
      />
    </label>
  );
}

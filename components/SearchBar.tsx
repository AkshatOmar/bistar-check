import { Search } from "lucide-react";

export default function SearchBar({
  defaultValue = "",
  large = false,
}: {
  defaultValue?: string;
  large?: boolean;
}) {
  return (
    <form action="/places" method="get" role="search" className="w-full">
      <label htmlFor="place-search" className="sr-only">
        Search a PG, hostel, society or sector
      </label>
      <div
        className={`flex items-center gap-2 rounded-full bg-white shadow-lg ring-1 ring-black/10 focus-within:ring-2 focus-within:ring-amber-400 ${
          large ? "p-2 pl-5" : "p-1.5 pl-4"
        }`}
      >
        <Search className="h-5 w-5 shrink-0 text-slate-500" aria-hidden />
        <input
          id="place-search"
          name="q"
          type="search"
          defaultValue={defaultValue}
          placeholder="Search PG, hostel, society or sector…"
          className={`min-w-0 flex-1 bg-transparent text-slate-900 outline-none placeholder:text-slate-400 ${
            large ? "py-2 text-base sm:text-lg" : "py-1.5 text-sm"
          }`}
        />
        <button
          type="submit"
          className={`shrink-0 rounded-full bg-[#10131f] font-semibold text-white transition hover:bg-[#232842] ${
            large ? "px-5 py-2.5" : "px-4 py-2 text-sm"
          }`}
        >
          Check
        </button>
      </div>
    </form>
  );
}

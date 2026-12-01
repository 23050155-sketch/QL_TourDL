import { Search } from "lucide-react";

export default function SearchBar({ value, onChange, placeholder = "Tìm kiếm..." }) {
  return (
    <div className="relative min-w-0 w-full sm:max-w-sm">
      <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        aria-label={placeholder}
        value={value} name="search"
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-solid border-slate-300 bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
      />
    </div>
  );
}

import { Search } from "lucide-react";
import type { Student } from "../types/pulse";

interface RecipientSearchProps {
  students: Student[];
  search: string;
  onSearchChange: (value: string) => void;
  selected: Student | null;
  onSelect: (student: Student) => void;
  placeholder?: string;
}

export function RecipientSearch({
  students,
  search,
  onSearchChange,
  selected,
  onSelect,
  placeholder = "Nickname or description…",
}: RecipientSearchProps) {
  const showResults = search.trim().length > 0;

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-300"
          strokeWidth={1.5}
        />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value.slice(0, 80))}
          placeholder={placeholder}
          className="w-full pl-9 pr-4 py-3 rounded-2xl bg-pink-50/50 border border-pink-100 text-stone-700 placeholder-stone-300 outline-none focus:ring-2 focus:ring-rose-100 focus:border-rose-200 transition-all text-sm"
        />
      </div>

      {selected && (
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-rose-50 border border-rose-200">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm flex-shrink-0"
            style={{ backgroundColor: selected.avatarColor }}
          >
            {selected.initials}
          </div>
          <div>
            <p className="text-stone-400 text-xs mb-0.5">For:</p>
            <p className="text-stone-700 text-sm">@{selected.nickname}</p>
            <p className="text-stone-400" style={{ fontSize: "11px" }}>
              {selected.name} · {selected.grade}
            </p>
          </div>
          <div className="ml-auto w-2 h-2 rounded-full bg-rose-500" />
        </div>
      )}

      {showResults && (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {students.length === 0 ? (
            <p className="text-stone-400 text-xs px-1 py-2">
              No matches — type a nickname or short description.
            </p>
          ) : (
            students.map((student) => (
              <button
                key={student.id}
                type="button"
                onClick={() => onSelect(student)}
                className={`w-full flex items-center gap-3 p-3 rounded-2xl text-left transition-all duration-200 border ${
                  selected?.id === student.id
                    ? "bg-rose-50 border-rose-200"
                    : "bg-white border-pink-50 hover:border-pink-100 hover:bg-pink-50/50"
                }`}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm flex-shrink-0"
                  style={{ backgroundColor: student.avatarColor }}
                >
                  {student.initials}
                </div>
                <div>
                  <p className="text-stone-700 text-sm">@{student.nickname}</p>
                  <p className="text-stone-400" style={{ fontSize: "11px" }}>
                    {student.name} · {student.grade}
                  </p>
                </div>
                {selected?.id === student.id && (
                  <div className="ml-auto w-2 h-2 rounded-full bg-rose-500" />
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

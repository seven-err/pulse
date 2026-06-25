import { Building2, HelpCircle } from "lucide-react";
import type { Department } from "../types/pulse";
import { isUnknownDepartment } from "../constants/departments";

interface DepartmentPickerProps {
  departments: Department[];
  selected: Department | null;
  onSelect: (department: Department) => void;
}

export function DepartmentPicker({ departments, selected, onSelect }: DepartmentPickerProps) {
  if (departments.length === 0) {
    return (
      <p className="text-stone-400 text-sm text-center py-8">
        No departments available for this school yet.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {departments.map((dept) => {
        const unknown = isUnknownDepartment(dept.id);
        const isSelected = selected?.id === dept.id;

        return (
          <button
            key={dept.id}
            type="button"
            onClick={() => onSelect(dept)}
            className={`flex flex-col items-center gap-2 p-4 rounded-2xl border text-center transition-all duration-200 ${
              isSelected
                ? unknown
                  ? "bg-stone-50 border-stone-200 shadow-sm"
                  : "bg-violet-50 border-violet-200 shadow-sm"
                : unknown
                ? "bg-stone-50/50 border-stone-100 hover:border-stone-200"
                : "bg-white border-pink-50 hover:border-violet-100"
            }`}
          >
            <div
              className={`w-14 h-14 rounded-xl flex items-center justify-center overflow-hidden bg-white border border-stone-100 ${
                isSelected ? (unknown ? "ring-2 ring-stone-200" : "ring-2 ring-violet-200") : ""
              }`}
            >
              {dept.logoUrl ? (
                <img
                  src={dept.logoUrl}
                  alt={dept.shortName ?? dept.name}
                  className="w-full h-full object-contain p-1.5"
                />
              ) : unknown ? (
                <HelpCircle
                  size={20}
                  strokeWidth={1.5}
                  className={isSelected ? "text-stone-500" : "text-stone-400"}
                />
              ) : (
                <Building2
                  size={18}
                  strokeWidth={1.5}
                  className={isSelected ? "text-violet-500" : "text-stone-400"}
                />
              )}
            </div>
            <span className="text-stone-700 text-xs leading-tight font-medium">
              {dept.shortName ?? dept.name}
            </span>
            {unknown ? (
              <span className="text-stone-400 text-[10px] leading-tight line-clamp-2">
                Not sure which department?
              </span>
            ) : dept.shortName ? (
              <span className="text-stone-400 text-[10px] leading-tight line-clamp-2">{dept.name}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

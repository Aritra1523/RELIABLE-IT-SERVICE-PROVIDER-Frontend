import { forwardRef } from "react";
import { cn } from "@/lib/utils";

const baseFieldStyles =
  "w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 disabled:bg-slate-50 disabled:text-slate-500";

export const Input = forwardRef(function Input({ label, error, hint, className, id, ...props }, ref) {
  const fieldId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={fieldId} className="block text-sm font-medium text-slate-700">{label}</label>}
      <input
        ref={ref}
        id={fieldId}
        className={cn(
          baseFieldStyles,
          error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20" : "border-slate-300",
          className
        )}
        {...props}
      />
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
      {!error && hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
});

export const Select = forwardRef(function Select(
  { label, error, options = [], placeholder, className, id, children, ...props },
  ref
) {
  const fieldId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={fieldId} className="block text-sm font-medium text-slate-700">{label}</label>}
      <select
        ref={ref}
        id={fieldId}
        className={cn(
          baseFieldStyles,
          error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20" : "border-slate-300",
          className
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
        {children}
      </select>
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea({ label, error, className, id, rows = 4, ...props }, ref) {
  const fieldId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={fieldId} className="block text-sm font-medium text-slate-700">{label}</label>}
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        className={cn(
          baseFieldStyles,
          "resize-y",
          error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20" : "border-slate-300",
          className
        )}
        {...props}
      />
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
});

import * as React from "react";
import { cn } from "@/lib/utils";

interface SelectItemProps {
  value: string;
  children: React.ReactNode;
}

const Select = React.forwardRef<HTMLSelectElement, {
  onValueChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  children?: React.ReactNode;
}>(({ onValueChange, placeholder = "", className, children, ...props }, ref) => {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onValueChange(e.target.value);
  };

  return (
    <select
      ref={ref}
      onChange={handleChange}
      className={cn(
        "flex h-10 w-full rounded-md border border-border bg-background px-3 pr-8 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50[&>._visually-hidden]:-not([disabled])+[&>option]:focus-visible",
        className,
      )}
      {...props}
    >
      <option disabled>{placeholder}</option>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          const value = (child.props as SelectItemProps).value;
          return (
            <option
              key={value}
              value={value}
              className="pl-2"
            >
              {(child.props as SelectItemProps).children}
            </option>
          );
        }
        return null;
      })}
    </select>
  );
});

export { Select };

const SelectItem = React.forwardRef<HTMLOptionElement, SelectItemProps>(({ value, children }, ref) => {
  return (
    <option
      ref={ref}
      value={value}
      className="pl-2"
    >
      {children}
    </option>
  );
});

export { SelectItem };

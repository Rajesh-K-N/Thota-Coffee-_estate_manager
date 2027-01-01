import * as React from "react";
import { cn } from "@/lib/utils";

interface AlertDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

const AlertDialog = React.forwardRef<HTMLDivElement, AlertDialogProps>(
  ({ open, children, ...props }, ref) => (
    <div ref={ref} role="dialog" aria-modal="true" className={cn("fixed inset-0 z-10 flex flex-col items-center justify-center pointer-events-none", open && "pointer-events-auto")} {...props}>
      {open && <div className="fixed inset-0 bg-black/50" />}
      {open && <div className="relative mt-16 w-full max-w-lg rounded-md border bg-card p-6 shadow-lg">{children}</div>}
    </div>
  )
);

const AlertDialogHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn("flex flex-col space-y-1.5", className)} {...props} />
);

const AlertDialogTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => <h2 ref={ref} className={cn("text-lg font-semibold", className)} {...props} />
);

const AlertDialogDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => <p ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
);

const AlertDialogContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn("space-y-6", className)} {...props} />
);

const AlertDialogFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn("flex items-end justify-end space-x-2", className)} {...props} />
);

const AlertDialogCancel = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, ...props }, ref) => <button ref={ref} className={cn("min-h-12 rounded-md bg-background px-3 py-1.5 text-sm font-medium", className)} {...props} />
);

const AlertDialogAction = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, ...props }, ref) => <button ref={ref} className={cn("min-h-12 rounded-md px-3 py-1.5 text-sm font-medium", className)} {...props} />
);

export { AlertDialog, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogContent, AlertDialogFooter, AlertDialogCancel, AlertDialogAction };

import * as React from "react";
import { cn } from "@/lib/utils";

interface TooltipProps extends React.HTMLAttributes<HTMLDivElement> {
  content: string;
}

const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(
  ({ className, content, children, ...props }, ref) => (
    <div
      ref={ref}
      title={content}
      className={cn("inline-flex", className)}
      {...props}
    >
      {children}
    </div>
  )
);
Tooltip.displayName = "Tooltip";

export { Tooltip };

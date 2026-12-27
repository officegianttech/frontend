import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "h-auto min-h-[5.5rem] w-full min-w-0 resize-y rounded-lg border border-border bg-white px-3 py-2 text-xs shadow-xs outline-none transition-colors duration-200 placeholder:text-xs placeholder:text-muted-foreground focus-visible:border-border focus-visible:ring-0 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm md:placeholder:text-sm dark:bg-input/30 dark:disabled:bg-input/80",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }

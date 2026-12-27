import * as React from "react"
import { cn } from "cn"

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex items-center gap-px text-xs font-medium leading-4 tracking-[-0.2px] text-navy select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 sm:text-sm sm:leading-5",
        className
      )}
      {...props}
    />
  )
}

export { Label }

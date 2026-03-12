import * as React from "react"
import { cn } from "@/lib/utils"

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean
  variant?: "light" | "dark"
}

const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, hover = false, variant = "light", children, ...props }, ref) => {
    const baseStyles = variant === "light"
      ? "bg-white/70 backdrop-blur-xl border border-white/30 shadow-xl rounded-xl"
      : "bg-black/30 backdrop-blur-xl border border-white/10 shadow-xl rounded-xl"

    const hoverStyles = hover
      ? "transition-all duration-300 hover:bg-white/90 hover:shadow-2xl hover:scale-[1.02] cursor-pointer"
      : ""

    return (
      <div
        ref={ref}
        className={cn(baseStyles, hoverStyles, className)}
        {...props}
      >
        {children}
      </div>
    )
  }
)
GlassCard.displayName = "GlassCard"

export { GlassCard }

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
        // Cap stempel: bingkai tinta tipis, huruf kapital rapat seperti cap
        // karet sungguhan. Warnanya diatur oleh `tone` di bawah.
        stamp:
          "h-6 rounded-[3px] border-[1.5px] border-current bg-transparent px-2 text-[11px] font-bold tracking-[0.08em] uppercase",
      },
      // Nada tinta cap. Hanya berpengaruh pada variant="stamp".
      // Semua warna teks memenuhi kontras AA di atas putih dan latar halaman.
      tone: {
        neutral: "",
        brand: "",
        alert: "",
        success: "",
        warning: "",
        danger: "",
      },
    },
    compoundVariants: [
      { variant: "stamp", tone: "neutral", className: "text-muted-foreground" },
      { variant: "stamp", tone: "brand", className: "text-primary" },
      { variant: "stamp", tone: "alert", className: "text-coral-strong" },
      { variant: "stamp", tone: "success", className: "text-success-strong" },
      { variant: "stamp", tone: "warning", className: "text-warning-strong" },
      { variant: "stamp", tone: "danger", className: "text-danger-strong" },
    ],
    defaultVariants: {
      variant: "default",
      tone: "neutral",
    },
  }
)

function Badge({
  className,
  variant = "default",
  tone = "neutral",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant, tone }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }

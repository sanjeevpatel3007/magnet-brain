import React from 'react';
import { cn } from "@/lib/utils";

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
    return (
        <button
            className={cn(
                "neumorphism-btn px-4 py-2 font-medium text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform",
                className
            )}
            ref={ref}
            {...props}
        />
    );
});
Button.displayName = "Button";

export { Button };

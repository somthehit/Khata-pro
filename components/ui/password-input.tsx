"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";

import { cn } from "@/lib/utils";
import { Input, type InputProps } from "@/components/ui/input";
import { calculatePasswordStrength } from "@/lib/utils/password";

interface PasswordInputProps extends InputProps {
  showStrengthMeter?: boolean;
}

const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, showStrengthMeter, value, onChange, ...props }, ref) => {
    const [show, setShow] = React.useState(false);
    const [focused, setFocused] = React.useState(false);

    const strength =
      showStrengthMeter && typeof value === "string" && value.length > 0
        ? calculatePasswordStrength(value as string)
        : null;

    return (
      <div className="space-y-1.5">
        <div className="relative">
          <Input
            ref={ref}
            type={show ? "text" : "password"}
            className={cn("pr-10", className)}
            value={value}
            onChange={onChange}
            onFocus={(e) => {
              setFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              props.onBlur?.(e);
            }}
            {...props}
          />
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShow((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {strength && focused && (
          <div className="space-y-1">
            <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className={`h-full rounded-full transition-all ${strength.color} ${strength.width}`}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Password strength: {strength.label}
            </p>
          </div>
        )}
      </div>
    );
  },
);
PasswordInput.displayName = "PasswordInput";

export { PasswordInput };

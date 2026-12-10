"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ThemeBackground } from "@/components/branding/theme-background";
import {
  AppBrandLockup,
  BRAND_RAIL_ALIGN_CLASS,
} from "@/components/layouts/app-header";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { LoginGeolocationNotice } from "@/features/auth/components/login-geolocation-notice";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export type LoginScreenProps = {
  className?: string;
  /** Form-level auth error from the login API (not field validation). */
  formError?: string;
  /** Show when the browser blocked geolocation for login audit. */
  locationBlocked?: boolean;
  /** Re-request GPS after the user enables location in browser settings. */
  onRetryLocationAccess?: () => void;
  /** Called with validated credentials — page wires POST /api/v1/auth/login. */
  onSubmitCredentials?: (values: LoginFormValues) => void | Promise<void>;
};

/**
 * Login presentation matching the approved Arkah Lighting dark entry screen.
 * Uses registry FormField, Input, Button, Separator.
 */
export function LoginScreen({
  className,
  formError,
  locationBlocked = false,
  onRetryLocationAccess,
  onSubmitCredentials,
}: LoginScreenProps) {
  const [showPassword, setShowPassword] = React.useState(false);
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
    mode: "onSubmit",
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const onSubmit = handleSubmit(async (values) => {
    await onSubmitCredentials?.(values);
  });

  return (
    <div
      className={cn(
        "bg-background text-foreground relative flex min-h-dvh flex-col overflow-hidden",
        "pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
        className
      )}
    >
      <ThemeBackground />

      <header
        className={cn(
          "relative z-20 flex shrink-0 items-center gap-4 pt-4 pr-3 sm:pt-5 sm:pr-4",
          BRAND_RAIL_ALIGN_CLASS
        )}
      >
        <AppBrandLockup wordmarkClassName="leading-none" />
        <Separator
          orientation="vertical"
          className="bg-foreground/40 hidden h-8 self-center sm:block"
        />
        <p className="text-foreground/90 hidden text-sm leading-none font-medium tracking-tight drop-shadow-[0_2px_8px_rgba(255,211,154,0.35)] sm:block dark:drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
          Let there be Light
        </p>
      </header>

      <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 px-4 py-6 sm:gap-12 sm:px-10 sm:py-10 lg:grid-cols-2 lg:gap-16">
        <section className="max-w-xl space-y-4 max-md:hidden md:block">
          <h1 className="text-foreground text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
            A Brighter Way to{" "}
            <span className="relative inline-block pb-1">
              Work
              <svg
                className="pointer-events-none absolute -bottom-1 left-0 h-3 w-full overflow-visible text-[#ffd39a]"
                viewBox="0 0 100 10"
                preserveAspectRatio="none"
                fill="none"
                aria-hidden
              >
                <path
                  d="M1.5 6.5C18 2.5 38 1.2 52 2.8C68 4.6 82 7.2 98.5 4.2"
                  stroke="currentColor"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </span>
            .
          </h1>
          <p className="text-muted-foreground max-w-md text-base sm:text-lg">
            Connecting people, processes and possibilities.
          </p>
        </section>

        <section className="w-full max-w-md justify-self-center lg:justify-self-end">
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-foreground text-2xl font-semibold tracking-tight">
                Sign in
              </h2>
              <p className="text-muted-foreground text-sm">
                Enter your credentials to continue
              </p>
            </div>

            {locationBlocked ? (
              <LoginGeolocationNotice onRetry={onRetryLocationAccess} />
            ) : null}

            <form
              className="flex flex-col gap-4"
              onSubmit={onSubmit}
              noValidate
            >
              {formError ? (
                <p
                  role="alert"
                  className="text-destructive text-sm"
                >
                  {formError}
                </p>
              ) : null}

              <FormField
                label="Username"
                htmlFor="username"
                required
                error={errors.username?.message}
              >
                <Input
                  id="username"
                  autoComplete="username"
                  placeholder="Enter your username"
                  aria-invalid={Boolean(errors.username) || undefined}
                  disabled={isSubmitting}
                  {...register("username")}
                />
              </FormField>

              <FormField
                label="Password"
                htmlFor="password"
                required
                error={errors.password?.message}
              >
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={Boolean(errors.password) || undefined}
                    disabled={isSubmitting}
                    className="pr-9"
                    {...register("password")}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="text-muted-foreground absolute top-1/2 right-1 size-6 -translate-y-1/2"
                    onClick={() => setShowPassword((value) => !value)}
                    disabled={isSubmitting}
                  >
                    {showPassword ? (
                      <EyeOffIcon aria-hidden />
                    ) : (
                      <EyeIcon aria-hidden />
                    )}
                  </Button>
                </div>
              </FormField>

              <Button
                type="submit"
                variant="saveSubmit"
                size="lg"
                className="mt-1 w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Signing in…" : "Sign in"}
              </Button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}

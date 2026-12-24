"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ThemeBackground } from "@/components/branding/theme-background";
import { WorkHeroUnderline } from "@/components/branding/work-hero-underline";
import { AppHeader, AppWordmark } from "@/components/layouts/app-header";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { LoginGeolocationNotice } from "@/features/auth/components/login-geolocation-notice";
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
 * Uses registry FormField, Input, Button, and the signed-in AppHeader.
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
        "bg-background text-foreground relative flex h-dvh w-full flex-col overflow-hidden",
        "pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
        className
      )}
    >
      <ThemeBackground />

      <AppHeader
        brand={
          <AppWordmark>
            <span className="md:hidden">Arkah</span>
            <span className="hidden md:inline">Arkah Lighting</span>
          </AppWordmark>
        }
        title="Let there be Light"
        className="absolute inset-x-0 top-0 z-20 pt-4 sm:pt-5"
      />

      <div className="absolute inset-0 z-10 flex">
        <section className="relative z-10 hidden flex-col items-start justify-center pr-12 pl-10 sm:pl-14 lg:flex lg:w-(--login-showcase-width)">
          <div className="max-w-lg space-y-5">
            <div className="inline-flex flex-col">
              <h1 className="text-foreground text-5xl leading-(--login-hero-leading) font-extrabold tracking-tight xl:text-6xl">
                A Brighter Way <br />
                to Work.
              </h1>
              <WorkHeroUnderline />
            </div>
            <p className="text-foreground/80 max-w-md text-lg font-normal tracking-tight">
              Connecting people, processes and possibilities.
            </p>
          </div>
        </section>

        <section className="relative z-10 flex min-h-0 w-full flex-1 items-center justify-center px-6 py-16 lg:w-(--login-signin-width) lg:flex-none lg:px-10">
          <div className="w-full max-w-sm space-y-6">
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
                <p role="alert" className="text-destructive text-sm">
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

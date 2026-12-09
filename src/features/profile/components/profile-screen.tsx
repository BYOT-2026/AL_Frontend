"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeIcon, EyeOffIcon, Pencil } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AvatarCropDialog } from "@/features/profile/components/avatar-crop-dialog";
import { PasswordStrengthMeter } from "@/features/profile/components/password-strength-meter";
import {
  avatarEmptyClassName,
  avatarHoverLabel,
  resolveAvatarInitials,
} from "@/features/profile/lib/avatar-display";
import {
  evaluatePasswordStrength,
  PASSWORD_STRENGTH_HINT,
} from "@/features/profile/lib/password-strength";
import {
  optionalMobileDigits,
  optionalPersonName,
  requiredPersonName,
  sanitizeMobileDigitsInput,
  sanitizePersonNameInput,
} from "@/lib/forms/validation";
import { cn } from "@/lib/utils";

export const PROFILE_FORM_ID = "profile-form";

const profileSchema = z.object({
  firstName: requiredPersonName("First name is required"),
  lastName: optionalPersonName(),
  mobile: optionalMobileDigits(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export type ProfileScreenProps = {
  className?: string;
  /** Account username — from GET user `login`. */
  username?: string;
  defaultFirstName?: string;
  defaultLastName?: string;
  /** Mobile digits — from GET user `phone`. */
  defaultMobile?: string;
  /** Existing avatar image URL when available. */
  avatarUrl?: string | null;
  /** Form id for an external header Save button (`form` attribute). */
  formId?: string;
  onSaveProfile?: (values: ProfileFormValues) => void | Promise<void>;
  onAvatarChange?: (file: File) => void | Promise<void>;
  /** Called on Save when the reset-password field is open and strong. */
  onResetPassword?: (newPassword: string) => void | Promise<void>;
  /** Header Save should disable while reset password is open and not Strong. */
  onSaveDisabledChange?: (disabled: boolean) => void;
  /**
   * Force the reset-password panel open (temporary password / must_change_password).
   * Toggle cannot dismiss it until the prop clears after a successful change.
   */
  requirePasswordChange?: boolean;
  /** Banner above the password field when a temporary password must be changed. */
  passwordChangeNotice?: string;
};

/**
 * My Profile presentation — avatar with in-circle edit control,
 * username, first/last name, mobile, reset password. Save lives in AppHeader.
 */
export function ProfileScreen({
  className,
  username = "demo",
  defaultFirstName = "",
  defaultLastName = "",
  defaultMobile = "",
  avatarUrl = null,
  formId = PROFILE_FORM_ID,
  onSaveProfile,
  onAvatarChange,
  onResetPassword,
  onSaveDisabledChange,
  requirePasswordChange = false,
  passwordChangeNotice,
}: ProfileScreenProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [localPreview, setLocalPreview] = React.useState<string | null>(null);
  const [cropSrc, setCropSrc] = React.useState<string | null>(null);
  const [cropOpen, setCropOpen] = React.useState(false);
  const [resetPasswordOpen, setResetPasswordOpen] = React.useState(
    requirePasswordChange
  );
  const [newPassword, setNewPassword] = React.useState("");
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [passwordError, setPasswordError] = React.useState<string | undefined>();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: defaultFirstName,
      lastName: defaultLastName,
      mobile: defaultMobile,
    },
    mode: "onSubmit",
  });

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = form;

  const firstNameField = register("firstName");
  const lastNameField = register("lastName");
  const mobileField = register("mobile");
  const firstName = watch("firstName");
  const lastName = watch("lastName");
  const initials = resolveAvatarInitials(username, firstName, lastName);
  const hoverLabel = avatarHoverLabel(username, firstName, lastName);
  const displayUrl = avatarUrl ?? localPreview;
  const passwordIsStrong = evaluatePasswordStrength(newPassword).isStrong;
  const saveDisabled =
    isSubmitting || (resetPasswordOpen && !passwordIsStrong);

  React.useEffect(() => {
    onSaveDisabledChange?.(saveDisabled);
  }, [onSaveDisabledChange, saveDisabled]);

  React.useEffect(() => {
    reset({
      firstName: defaultFirstName,
      lastName: defaultLastName,
      mobile: defaultMobile,
    });
  }, [defaultFirstName, defaultLastName, defaultMobile, reset]);

  React.useEffect(() => {
    if (requirePasswordChange) {
      setResetPasswordOpen(true);
    }
  }, [requirePasswordChange]);

  React.useEffect(() => {
    if (avatarUrl && localPreview && avatarUrl !== localPreview) {
      if (localPreview.startsWith("blob:")) URL.revokeObjectURL(localPreview);
      setLocalPreview(null);
    }
  }, [avatarUrl, localPreview]);

  React.useEffect(() => {
    return () => {
      if (localPreview?.startsWith("blob:")) URL.revokeObjectURL(localPreview);
      if (cropSrc?.startsWith("blob:")) URL.revokeObjectURL(cropSrc);
    };
  }, [localPreview, cropSrc]);

  const onSubmit = handleSubmit(async (values) => {
    if (resetPasswordOpen || requirePasswordChange) {
      const strength = evaluatePasswordStrength(newPassword);
      if (!strength.isStrong) {
        setPasswordError(PASSWORD_STRENGTH_HINT);
        return;
      }
      setPasswordError(undefined);
      try {
        await onResetPassword?.(newPassword);
      } catch {
        return;
      }
      setNewPassword("");
      setShowNewPassword(false);
      if (!requirePasswordChange) {
        setResetPasswordOpen(false);
      }
    }
    if (!requirePasswordChange) {
      await onSaveProfile?.(values);
    }
  });

  const handleToggleResetPassword = () => {
    if (requirePasswordChange) return;
    setResetPasswordOpen((open) => {
      if (open) {
        setNewPassword("");
        setShowNewPassword(false);
        setPasswordError(undefined);
      }
      return !open;
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (cropSrc?.startsWith("blob:")) URL.revokeObjectURL(cropSrc);
    const nextUrl = URL.createObjectURL(file);
    setCropSrc(nextUrl);
    setCropOpen(true);
    event.target.value = "";
  };

  const handleCropped = async (blob: Blob) => {
    const file = new File([blob], "avatar.png", { type: "image/png" });
    const url = URL.createObjectURL(blob);
    if (localPreview?.startsWith("blob:")) URL.revokeObjectURL(localPreview);
    setLocalPreview(url);
    await onAvatarChange?.(file);
  };

  const handleCropOpenChange = (open: boolean) => {
    setCropOpen(open);
    if (!open && cropSrc?.startsWith("blob:")) {
      URL.revokeObjectURL(cropSrc);
      setCropSrc(null);
    }
  };

  return (
    <PageContainer className={cn(className)}>
      <ContentArea className="max-w-lg gap-8">
        <section className="w-fit" aria-label="Avatar">
          <div className="relative size-32 sm:size-36">
            <Tooltip>
              <TooltipTrigger
                render={
                  <div
                    className="size-full rounded-full"
                    aria-label={hoverLabel}
                  >
                    <Avatar
                      className={cn(
                        "size-full overflow-hidden after:border-border/50",
                        !displayUrl && avatarEmptyClassName
                      )}
                    >
                      {displayUrl ? (
                        <AvatarImage src={displayUrl} alt="Profile photo" />
                      ) : null}
                      <AvatarFallback
                        className={cn(
                          "text-2xl font-semibold tracking-wide sm:text-3xl",
                          avatarEmptyClassName
                        )}
                      >
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                }
              />
              <TooltipContent side="right">{hoverLabel}</TooltipContent>
            </Tooltip>

            <Button
              type="button"
              variant="secondary"
              size="icon-sm"
              aria-label="Edit photo"
              className="absolute right-1 bottom-1 z-10 rounded-full border-0 bg-clip-border shadow-sm ring-2 ring-background"
              onClick={() => fileInputRef.current?.click()}
            >
              <Pencil className="size-3.5" aria-hidden />
            </Button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              aria-hidden
              tabIndex={-1}
              onChange={handleFileChange}
            />
          </div>
        </section>

        <AvatarCropDialog
          open={cropOpen}
          imageSrc={cropSrc}
          onOpenChange={handleCropOpenChange}
          onCropped={handleCropped}
        />

        <section className="flex flex-col gap-4" aria-label="Account details">
          <FormField label="Username" htmlFor="profile-username">
            <Input
              id="profile-username"
              value={username}
              readOnly
              disabled
              autoComplete="username"
            />
          </FormField>

          <form
            id={formId}
            className="flex flex-col gap-4"
            onSubmit={onSubmit}
            noValidate
          >
            <FormField
              label="First name"
              htmlFor="profile-first-name"
              required
              error={errors.firstName?.message}
            >
              <Input
                id="profile-first-name"
                autoComplete="given-name"
                aria-invalid={Boolean(errors.firstName) || undefined}
                disabled={isSubmitting}
                name={firstNameField.name}
                ref={firstNameField.ref}
                onBlur={firstNameField.onBlur}
                onChange={(event) => {
                  event.target.value = sanitizePersonNameInput(
                    event.target.value
                  );
                  firstNameField.onChange(event);
                }}
              />
            </FormField>

            <FormField
              label="Last name"
              htmlFor="profile-last-name"
              error={errors.lastName?.message}
            >
              <Input
                id="profile-last-name"
                autoComplete="family-name"
                aria-invalid={Boolean(errors.lastName) || undefined}
                disabled={isSubmitting}
                name={lastNameField.name}
                ref={lastNameField.ref}
                onBlur={lastNameField.onBlur}
                onChange={(event) => {
                  event.target.value = sanitizePersonNameInput(
                    event.target.value
                  );
                  lastNameField.onChange(event);
                }}
              />
            </FormField>

            <FormField
              label="Mobile number"
              htmlFor="profile-mobile"
              error={errors.mobile?.message}
            >
              <Input
                id="profile-mobile"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={10}
                pattern="[0-9]*"
                aria-invalid={Boolean(errors.mobile) || undefined}
                disabled={isSubmitting}
                name={mobileField.name}
                ref={mobileField.ref}
                onBlur={mobileField.onBlur}
                onChange={(event) => {
                  event.target.value = sanitizeMobileDigitsInput(
                    event.target.value
                  );
                  mobileField.onChange(event);
                }}
              />
            </FormField>

            <Button
              type="button"
              variant="outline"
              className="w-fit"
              onClick={handleToggleResetPassword}
              disabled={isSubmitting || requirePasswordChange}
              aria-expanded={resetPasswordOpen}
            >
              {requirePasswordChange ? "Change temporary password" : "Reset password"}
            </Button>

            {resetPasswordOpen ? (
              <div className="flex flex-col gap-3">
                {passwordChangeNotice || requirePasswordChange ? (
                  <p className="text-muted-foreground text-sm" role="status">
                    {passwordChangeNotice ??
                      "Change the temporary password before continuing."}
                  </p>
                ) : null}
                <FormField
                  label="New password"
                  htmlFor="profile-new-password"
                  required
                  error={passwordError}
                  description={PASSWORD_STRENGTH_HINT}
                >
                  <InputGroup
                    className={cn(
                      passwordError &&
                        "border-destructive ring-destructive/20"
                    )}
                  >
                    <InputGroupInput
                      id="profile-new-password"
                      type={showNewPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={newPassword}
                      aria-invalid={Boolean(passwordError) || undefined}
                      disabled={isSubmitting}
                      onChange={(event) => {
                        setNewPassword(event.target.value);
                        if (passwordError) setPasswordError(undefined);
                      }}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupButton
                        type="button"
                        size="icon-xs"
                        aria-label={
                          showNewPassword ? "Hide password" : "Show password"
                        }
                        onClick={() =>
                          setShowNewPassword((visible) => !visible)
                        }
                        disabled={isSubmitting}
                      >
                        {showNewPassword ? (
                          <EyeOffIcon aria-hidden />
                        ) : (
                          <EyeIcon aria-hidden />
                        )}
                      </InputGroupButton>
                    </InputGroupAddon>
                  </InputGroup>
                </FormField>
                <PasswordStrengthMeter password={newPassword} />
              </div>
            ) : null}
          </form>
        </section>
      </ContentArea>
    </PageContainer>
  );
}

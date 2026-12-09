import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { AppHeader, AppWordmark } from "@/components/layouts/app-header";
import { Button } from "@/components/ui/button";
import {
  PROFILE_FORM_ID,
  ProfileScreen,
  type ProfileScreenProps,
} from "@/features/profile/components/profile-screen";

function ProfileStoryShell(props: ProfileScreenProps) {
  const [saveDisabled, setSaveDisabled] = React.useState(false);

  return (
    <div className="dark bg-background text-foreground min-h-dvh">
      <AppHeader
        brand={<AppWordmark className="leading-none" />}
        title="Profile"
        actions={
          <Button
            type="submit"
            form={PROFILE_FORM_ID}
            variant="saveSubmit"
            size="sm"
            disabled={saveDisabled}
          >
            Save
          </Button>
        }
        className="pt-4 sm:pt-5"
      />
      <ProfileScreen {...props} onSaveDisabledChange={setSaveDisabled} />
    </div>
  );
}

const meta = {
  title: "Screens/Profile",
  component: ProfileScreen,
  parameters: { layout: "fullscreen" },
  args: {
    username: "demo",
    defaultFirstName: "Dana",
    defaultLastName: "Morgan",
    defaultMobile: "9845012345",
    onSaveProfile: fn(),
    onAvatarChange: fn(),
    onResetPassword: fn(),
  },
  render: (args) => <ProfileStoryShell {...args} />,
} satisfies Meta<typeof ProfileScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText(/^username/i)).toHaveValue("demo");
    await expect(canvas.getByLabelText(/^first name/i)).toHaveValue("Dana");
    await expect(canvas.getByLabelText(/^last name/i)).toHaveValue("Morgan");
    await expect(canvas.getByLabelText(/^mobile number$/i)).toHaveValue(
      "9845012345"
    );
    await expect(
      canvas.getByRole("button", { name: /edit photo/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: /^save$/i })
    ).toBeEnabled();
    await expect(
      canvas.getByRole("button", { name: /reset password/i })
    ).toBeInTheDocument();
    await expect(canvas.queryByAltText(/profile photo/i)).toBeNull();
    await userEvent.hover(canvas.getByLabelText(/^dana morgan$/i));
    await expect(await canvas.findByRole("tooltip")).toHaveTextContent(
      "Dana Morgan"
    );
  },
};

export const UsernameAvatarTooltip: Story = {
  args: {
    defaultFirstName: "",
    defaultLastName: "",
    defaultMobile: "",
  },
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByLabelText(/^demo$/i));
    await expect(await canvas.findByRole("tooltip")).toHaveTextContent("demo");
  },
};

export const RequiredFirstName: Story = {
  args: {
    defaultFirstName: "",
    defaultLastName: "",
    defaultMobile: "",
  },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^save$/i }));
    await expect(args.onSaveProfile).not.toHaveBeenCalled();
    await expect(canvas.getByText(/first name is required/i)).toBeInTheDocument();
  },
};

export const MustChangePassword: Story = {
  args: {
    requirePasswordChange: true,
    passwordChangeNotice: "Change the temporary password before continuing.",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /change temporary password/i })
    ).toBeDisabled();
    await expect(canvas.getByLabelText(/^new password/i)).toBeInTheDocument();
    await expect(
      canvas.getByText(/change the temporary password before continuing/i)
    ).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: /^save$/i })).toBeDisabled();
  },
};

export const ResetPassword: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /reset password/i })
    );
    const passwordField = canvas.getByLabelText(/^new password/i);
    await expect(passwordField).toBeInTheDocument();
    await expect(passwordField).toHaveAttribute("type", "password");
    await expect(
      canvas.getByRole("button", { name: /show password/i })
    ).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: /^save$/i })).toBeDisabled();
    await expect(canvas.getByText("—")).toBeInTheDocument();
    await userEvent.type(passwordField, "Abcdef1!");
    await expect(canvas.getByText("Strong")).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: /^save$/i })).toBeEnabled();
    await userEvent.click(
      canvas.getByRole("button", { name: /show password/i })
    );
    await expect(passwordField).toHaveAttribute("type", "text");
    await expect(
      canvas.getByRole("button", { name: /hide password/i })
    ).toBeInTheDocument();
  },
};

export const ResetPasswordSave: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /reset password/i })
    );
    await expect(canvas.getByRole("button", { name: /^save$/i })).toBeDisabled();
    await userEvent.type(
      canvas.getByLabelText(/^new password/i),
      "Abcdef1!"
    );
    await expect(canvas.getByRole("button", { name: /^save$/i })).toBeEnabled();
    await userEvent.click(canvas.getByRole("button", { name: /^save$/i }));
    await expect(args.onResetPassword).toHaveBeenCalledWith("Abcdef1!");
    await expect(args.onSaveProfile).toHaveBeenCalled();
  },
};

export const SaveProfile: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.clear(canvas.getByLabelText(/^first name/i));
    await userEvent.type(canvas.getByLabelText(/^first name/i), "Ada");
    await userEvent.clear(canvas.getByLabelText(/^last name/i));
    await userEvent.type(canvas.getByLabelText(/^last name/i), "Lovelace");
    await userEvent.clear(canvas.getByLabelText(/^mobile number$/i));
    await userEvent.type(canvas.getByLabelText(/^mobile number$/i), "9876543210");
    await userEvent.click(canvas.getByRole("button", { name: /^save$/i }));
    await expect(args.onSaveProfile).toHaveBeenCalledWith({
      firstName: "Ada",
      lastName: "Lovelace",
      mobile: "9876543210",
    });
  },
};

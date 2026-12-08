import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Guideline, Section, Swatch, TokenRow } from "./_helpers";

const semantic = [
  ["--background", "bg-background", "Page canvas"],
  ["--foreground", "bg-foreground", "Primary text"],
  ["--card", "bg-card", "Card surface"],
  ["--card-foreground", "bg-card-foreground", "Card text"],
  ["--popover", "bg-popover", "Popover surface"],
  ["--popover-foreground", "bg-popover-foreground", "Popover text"],
  ["--primary", "bg-primary", "Primary actions"],
  ["--primary-foreground", "bg-primary-foreground", "On-primary text"],
  ["--secondary", "bg-secondary", "Secondary fills"],
  ["--secondary-foreground", "bg-secondary-foreground", "On-secondary text"],
  ["--muted", "bg-muted", "Muted fills"],
  ["--muted-foreground", "bg-muted-foreground", "Muted text"],
  ["--accent", "bg-accent", "Accent fills"],
  ["--accent-foreground", "bg-accent-foreground", "On-accent text"],
  ["--destructive", "bg-destructive", "Destructive / error"],
  ["--border", "bg-border", "Borders"],
  ["--input", "bg-input", "Input chrome"],
  ["--ring", "bg-ring", "Focus ring"],
  ["--sidebar", "bg-sidebar", "Sidebar surface"],
  ["--sidebar-primary", "bg-sidebar-primary", "Sidebar accent"],
] as const;

function SemanticColoursDemo() {
  return (
    <div className="flex flex-col gap-6">
      <Section
        title="Semantic Colours"
        description="V8 OKLCH semantic tokens. Values resolve from styles/themes.css; utilities from globals.css @theme."
      >
        <Guideline>
          Do not redefine these colours in components. Use semantic utilities
          only.
        </Guideline>
      </Section>
      <div>
        {semantic.map(([name, utility, usage]) => (
          <TokenRow
            key={name}
            name={name}
            value={`${utility} → var(${name})`}
            usage={usage}
            source="styles/themes.css"
            preview={<Swatch className={utility} label={name} />}
          />
        ))}
      </div>
    </div>
  );
}

const meta = {
  title: "Foundations/Colours/Semantic Colours",
  component: SemanticColoursDemo,
} satisfies Meta<typeof SemanticColoursDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};

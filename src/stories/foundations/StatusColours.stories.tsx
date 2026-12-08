import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { STATUS_TONE, type StatusTone } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

import { Guideline, Section, ThemePanel } from "./_helpers";

const tones: { tone: StatusTone; usage: string }[] = [
  { tone: "danger", usage: "Draft, unpaid, inactive, failure" },
  { tone: "info", usage: "Submitted, open, pending, in progress" },
  { tone: "purple", usage: "Confirmed" },
  { tone: "success", usage: "Completed, paid, active, converted" },
  { tone: "successAlt", usage: "Alternate success fill (preserved)" },
  { tone: "warning", usage: "Low stock, unmatched, unallocated" },
  { tone: "partial", usage: "Partial / partially paid (Workflow orange)" },
  { tone: "indigo", usage: "Queued, purchase queue, under allocated" },
  { tone: "muted", usage: "Cancelled / default fallback" },
];

function StatusColoursDemo() {
  return (
    <div className="flex flex-col gap-8">
      <Section
        title="Status Colours"
        description="Centralized in styles/tokens.css and consumed by src/lib/status-styles.ts. Exact V8 hex values."
      >
        <Guideline>
          Use <code>STATUS_TONE</code> / <code>statusBadgeClass</code>. Do not
          re-hardcode status hex in features. Partial is a dedicated tone (D2).
        </Guideline>
      </Section>

      <div className="grid gap-4 lg:grid-cols-2">
        <ThemePanel mode="light">
          <ul className="flex flex-col gap-2">
            {tones.map(({ tone, usage }) => (
              <li
                key={tone}
                className="flex items-center justify-between gap-3"
              >
                <span className={cn("inline-flex text-xs", STATUS_TONE[tone])}>
                  {tone}
                </span>
                <span className="text-muted-foreground text-[11px]">
                  {usage}
                </span>
              </li>
            ))}
          </ul>
        </ThemePanel>
        <ThemePanel mode="dark">
          <ul className="flex flex-col gap-2">
            {tones.map(({ tone, usage }) => (
              <li
                key={tone}
                className="flex items-center justify-between gap-3"
              >
                <span className={cn("inline-flex text-xs", STATUS_TONE[tone])}>
                  {tone}
                </span>
                <span className="text-muted-foreground text-[11px]">
                  {usage}
                </span>
              </li>
            ))}
          </ul>
        </ThemePanel>
      </div>

      <Section title="Add-row action token">
        <button
          type="button"
          className="flex size-7 items-center justify-center rounded-md bg-[var(--action-add-bg)] text-sm font-semibold text-[var(--action-add-fg)] hover:bg-[var(--action-add-bg-hover)] dark:bg-[var(--action-add-bg-dark)] dark:text-[var(--action-add-fg-dark)] dark:hover:bg-[var(--action-add-bg-hover-dark)]"
          aria-label="Add row"
        >
          +
        </button>
        <p className="text-muted-foreground mt-2 font-mono text-[11px]">
          --action-add-* · V8 ADD_ROW_ICON_BUTTON_CLASS
        </p>
      </Section>
    </div>
  );
}

const meta = {
  title: "Foundations/Colours/Status Colours",
  component: StatusColoursDemo,
} satisfies Meta<typeof StatusColoursDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};

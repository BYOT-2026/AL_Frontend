import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  LayoutDashboard,
  Package,
  Plus,
  Search,
  Settings,
} from "lucide-react";

import { Guideline, Section } from "./_helpers";

function IconographyDemo() {
  const icons = [
    LayoutDashboard,
    Package,
    Settings,
    Search,
    CalendarDays,
    ChevronDown,
    Check,
    Plus,
    Bell,
  ];

  return (
    <div className="flex flex-col gap-6">
      <Section
        title="Iconography"
        description="Primary set: lucide-react (V8). Default inline size inside controls: size-4 unless component CSS sizes icons."
      >
        <Guideline>
          Hugeicons only where an approved extract requires it (ReflectiveCard
          deferred). Do not mix emoji as icons.
        </Guideline>
      </Section>
      <div className="flex flex-wrap gap-4">
        {icons.map((Icon) => (
          <div
            key={Icon.displayName ?? Icon.name}
            className="border-border/60 flex size-10 items-center justify-center rounded-lg border"
          >
            <Icon className="size-4" aria-hidden />
          </div>
        ))}
      </div>
    </div>
  );
}

const meta = {
  title: "Foundations/Visual Treatments/Iconography",
  component: IconographyDemo,
} satisfies Meta<typeof IconographyDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};

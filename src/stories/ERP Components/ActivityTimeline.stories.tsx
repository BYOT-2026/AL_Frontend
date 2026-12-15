import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ActivityTimeline } from "@/components/erp/activity-timeline";
import {
  activityToChainItemView,
  groupActivitiesForChain,
} from "@/features/activity/model/activity-display";
import type { Activity } from "@/features/activity/model/activity.types";

const activities: Activity[] = [
  {
    id: "1",
    via: "Call",
    date: "2026-10-26",
    time: "14:00:00",
    remarks: "Call today afternoon 2:00PM",
    type: "interaction",
    status: "failure",
    documentNumber: "ENQ-001",
    referenceId: "22222222-2222-4222-8222-222222222222",
    reason: "Enquiry",
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "2",
    via: "Chat",
    date: "2026-09-16",
    time: "10:30:00",
    remarks: "Follow up on quote",
    type: "follow_up",
    status: "scheduled",
    documentNumber: "ENQ-001",
    referenceId: "22222222-2222-4222-8222-222222222222",
    reason: "Enquiry",
    createdAt: "",
    updatedAt: "",
  },
];

const storyActor = {
  imageUrl: null,
  initials: "AK",
  displayName: "Adarsh Kumar",
  username: "adarsh",
};

const meta = {
  title: "ERP Components/ActivityTimeline",
  component: ActivityTimeline,
  args: {
    groups: groupActivitiesForChain(activities, {
      defaultActor: storyActor,
      documentStageLabel: "Enquiry",
    }),
  },
} satisfies Meta<typeof ActivityTimeline>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = { args: { groups: [] } };

export const LongRemarks: Story = {
  args: {
    groups: [
      {
        dateKey: "2026-09-15",
        dateLabel: "15 Sep 2026",
        items: [
          activityToChainItemView(
            {
              ...activities[0]!,
              remarks:
                "On-site survey for lobby retrofit covering track lights, emergency exit signage, and driver spare stock availability across two warehouses with follow-up required.",
            },
            storyActor
          ),
        ],
      },
    ],
  },
};
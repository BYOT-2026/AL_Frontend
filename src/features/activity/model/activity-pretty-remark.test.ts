import { describe, expect, it } from "vitest";

import { prettyActivityRemark } from "@/features/activity/model/activity-pretty-remark";

describe("prettyActivityRemark", () => {
  it("rewrites the sales-order timeline lines from the backend", () => {
    expect(
      prettyActivityRemark("Draft Final Order fo-26-27-004 created.")
    ).toBe("Billed final order FO-26-27-004 was created.");
    expect(
      prettyActivityRemark("Refund rfd-26-27-001 requested (1000.00)")
    ).toBe("A refund of ₹1,000.00 was requested (RFD-26-27-001).");
    expect(
      prettyActivityRemark("Credit note cn-26-27-001 recorded (1000.00)")
    ).toBe("A credit note of ₹1,000.00 was recorded (CN-26-27-001).");
    expect(
      prettyActivityRemark("Payment pay-26-27-001 recorded (10000.00)")
    ).toBe("A payment of ₹10,000.00 was received (PAY-26-27-001).");
    expect(
      prettyActivityRemark("smp-1 sample issued; stock moved out of inventory.")
    ).toBe("Sample SMP-1 was issued. The items were taken from stock.");
    expect(
      prettyActivityRemark(
        "dc-1 delivery challan issued; stock moved out of inventory."
      )
    ).toBe(
      "Delivery challan DC-1 was issued. The items were taken from stock."
    );
  });

  it("rewrites the other server lifecycle remarks", () => {
    expect(prettyActivityRemark("Final Order fo-26-27-001 submitted.")).toBe(
      "Final order FO-26-27-001 was invoiced."
    );
    expect(prettyActivityRemark("Sales order so-26-27-001 confirmed")).toBe(
      "Sales order SO-26-27-001 was confirmed."
    );
    expect(
      prettyActivityRemark("Sales order so-26-27-001 created and confirmed")
    ).toBe("Sales order SO-26-27-001 was created and confirmed.");
    expect(
      prettyActivityRemark(
        "Sales order so-26-27-001 canceled: Customer withdrew"
      )
    ).toBe("Sales order SO-26-27-001 was canceled: Customer withdrew");
    expect(prettyActivityRemark("sr-1 recorded.")).toBe(
      "Sales return SR-1 was recorded."
    );
    expect(prettyActivityRemark("mr-2 approved.")).toBe(
      "Material return MR-2 was approved."
    );
    expect(prettyActivityRemark("Sample Return Follow-up (smp-1)")).toBe(
      "Sample return follow-up for SMP-1"
    );
    expect(prettyActivityRemark("Quotation is converted to sales order")).toBe(
      "This quotation was converted to a sales order."
    );
    expect(prettyActivityRemark("Enquiry is converted to quotation")).toBe(
      "This enquiry was converted to a quotation."
    );
    expect(prettyActivityRemark("Prudhvi onboarded by Adarsh Acharya")).toBe(
      "Prudhvi was onboarded by Adarsh Acharya."
    );
  });

  it("leaves user-typed remarks unchanged", () => {
    expect(prettyActivityRemark("Didn't respond")).toBe("Didn't respond");
    expect(prettyActivityRemark("Follow up on quote")).toBe(
      "Follow up on quote"
    );
  });
});

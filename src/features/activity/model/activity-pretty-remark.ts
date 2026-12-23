const wholeRupees = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

function displayDocumentNumber(value: string): string {
  return value.trim().toUpperCase();
}

function formatActivityMoney(amount: string): string {
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(amount.trim());
  if (!match) return amount.trim();
  const [, sign, whole, fraction] = match;
  return `${sign}₹${wholeRupees.format(BigInt(whole ?? "0"))}.${(fraction ?? "").padEnd(2, "0")}`;
}

function returnKindLabel(documentNumber: string): string {
  const token = documentNumber.trim().toLowerCase();
  if (token.startsWith("mr-")) return "Material return";
  if (token.startsWith("sr-")) return "Sales return";
  return "Return";
}

function slipIssuedCopy(documentNumber: string, tookStock: boolean): string {
  const number = displayDocumentNumber(documentNumber);
  const token = documentNumber.trim().toLowerCase();
  const stock = tookStock ? " The items were taken from stock." : "";
  if (token.startsWith("smp-")) {
    return `Sample ${number} was issued.${stock}`;
  }
  if (token.startsWith("dc-")) {
    return `Delivery challan ${number} was issued.${stock}`;
  }
  if (token.startsWith("reg-")) {
    return `Regular slip ${number} was issued.${stock}`;
  }
  return `${number} was issued.${stock}`;
}

/**
 * Turn server-authored activity remarks into short, plain-English timeline copy.
 * User-typed remarks that do not match a known server pattern are left unchanged.
 */
export function prettyActivityRemark(raw: string): string {
  const text = raw.trim();
  if (!text) return text;

  const draftFinalOrder = /^Draft Final Order\s+(\S+)\s+created\.?$/i.exec(
    text
  );
  if (draftFinalOrder?.[1]) {
    return `Billed final order ${displayDocumentNumber(draftFinalOrder[1])} was created.`;
  }

  const submittedFinalOrder = /^Final Order\s+(\S+)\s+submitted\.?$/i.exec(
    text
  );
  if (submittedFinalOrder?.[1]) {
    return `Final order ${displayDocumentNumber(submittedFinalOrder[1])} was invoiced.`;
  }

  const sampleIssuedStock =
    /^(\S+)\s+sample issued;\s*stock moved out of inventory\.?$/i.exec(text);
  if (sampleIssuedStock?.[1]) {
    return slipIssuedCopy(sampleIssuedStock[1], true);
  }

  const challanIssuedStock =
    /^(\S+)\s+delivery challan issued;\s*stock moved out of inventory\.?$/i.exec(
      text
    );
  if (challanIssuedStock?.[1]) {
    return slipIssuedCopy(challanIssuedStock[1], true);
  }

  const issuedOnly = /^(\S+)\s+issued\.?$/i.exec(text);
  if (issuedOnly?.[1]) {
    return slipIssuedCopy(issuedOnly[1], false);
  }

  const payment = /^Payment\s+(\S+)\s+recorded\s+\(([^)]+)\)\.?$/i.exec(text);
  if (payment?.[1] && payment[2]) {
    return `A payment of ${formatActivityMoney(payment[2])} was received (${displayDocumentNumber(payment[1])}).`;
  }

  const refund = /^Refund\s+(\S+)\s+requested\s+\(([^)]+)\)\.?$/i.exec(text);
  if (refund?.[1] && refund[2]) {
    return `A refund of ${formatActivityMoney(refund[2])} was requested (${displayDocumentNumber(refund[1])}).`;
  }

  const creditRecorded =
    /^Credit note\s+(\S+)\s+recorded\s+\(([^)]+)\)\.?$/i.exec(text);
  if (creditRecorded?.[1] && creditRecorded[2]) {
    return `A credit note of ${formatActivityMoney(creditRecorded[2])} was recorded (${displayDocumentNumber(creditRecorded[1])}).`;
  }

  const creditFinalized =
    /^Credit note\s+(\S+)\s+finalized\s+\(([^)]+)\)\.?$/i.exec(text);
  if (creditFinalized?.[1] && creditFinalized[2]) {
    return `A credit note of ${formatActivityMoney(creditFinalized[2])} was finalized (${displayDocumentNumber(creditFinalized[1])}).`;
  }

  const salesOrderConfirmed = /^Sales order\s+(\S+)\s+confirmed\.?$/i.exec(
    text
  );
  if (salesOrderConfirmed?.[1]) {
    return `Sales order ${displayDocumentNumber(salesOrderConfirmed[1])} was confirmed.`;
  }

  const salesOrderCreated =
    /^Sales order\s+(\S+)\s+created and confirmed\.?$/i.exec(text);
  if (salesOrderCreated?.[1]) {
    return `Sales order ${displayDocumentNumber(salesOrderCreated[1])} was created and confirmed.`;
  }

  const salesOrderCanceled = /^Sales order\s+(\S+)\s+canceled:\s*(.+)$/i.exec(
    text
  );
  if (salesOrderCanceled?.[1] && salesOrderCanceled[2]) {
    return `Sales order ${displayDocumentNumber(salesOrderCanceled[1])} was canceled: ${salesOrderCanceled[2].trim()}`;
  }

  if (/^Tally invoice mapping updated\.?$/i.test(text)) {
    return "The Tally invoice details were updated.";
  }

  const sampleFollowUp = /^Sample Return Follow-up\s+\((\S+)\)\.?$/i.exec(text);
  if (sampleFollowUp?.[1]) {
    return `Sample return follow-up for ${displayDocumentNumber(sampleFollowUp[1])}`;
  }

  const returnEvent =
    /^((?:sr|mr)-\S+)\s+(recorded|lines added|approved|rejected)\.?$/i.exec(
      text
    );
  if (returnEvent?.[1] && returnEvent[2]) {
    const number = displayDocumentNumber(returnEvent[1]);
    const kind = returnKindLabel(returnEvent[1]);
    const event = returnEvent[2].toLowerCase();
    if (event === "recorded") return `${kind} ${number} was recorded.`;
    if (event === "lines added") {
      return `More items were added to ${kind.toLowerCase()} ${number}.`;
    }
    if (event === "approved") return `${kind} ${number} was approved.`;
    return `${kind} ${number} was rejected.`;
  }

  if (/^Quotation is converted to sales order\.?$/i.test(text)) {
    return "This quotation was converted to a sales order.";
  }

  if (/^Enquiry is converted to quotation\.?$/i.test(text)) {
    return "This enquiry was converted to a quotation.";
  }

  const enquiryDraft = /^Enquiry\s+(\S+)\s+saved as draft\.?$/i.exec(text);
  if (enquiryDraft?.[1]) {
    return `Enquiry ${displayDocumentNumber(enquiryDraft[1])} was saved as a draft.`;
  }

  if (/^Customer and lead cleared(?: by (.+))?$/i.test(text)) {
    const by = /^Customer and lead cleared by (.+)$/i.exec(text)?.[1];
    return by
      ? `Customer and lead were cleared by ${by.trim()}.`
      : "Customer and lead were cleared.";
  }

  const assignedBoth =
    /^(.+) assigned as customer and (.+) assigned as lead(?: by (.+))?$/i.exec(
      text
    );
  if (assignedBoth?.[1] && assignedBoth[2]) {
    const by = assignedBoth[3]?.trim();
    const sentence = `${assignedBoth[1].trim()} was assigned as the customer and ${assignedBoth[2].trim()} was assigned as the lead`;
    return by ? `${sentence} by ${by}.` : `${sentence}.`;
  }

  const assignedCustomer = /^(.+) assigned as customer(?: by (.+))?$/i.exec(
    text
  );
  if (assignedCustomer?.[1]) {
    const by = assignedCustomer[2]?.trim();
    return by
      ? `${assignedCustomer[1].trim()} was assigned as the customer by ${by}.`
      : `${assignedCustomer[1].trim()} was assigned as the customer.`;
  }

  const assignedLead = /^(.+) assigned as lead(?: by (.+))?$/i.exec(text);
  if (assignedLead?.[1]) {
    const by = assignedLead[2]?.trim();
    return by
      ? `${assignedLead[1].trim()} was assigned as the lead by ${by}.`
      : `${assignedLead[1].trim()} was assigned as the lead.`;
  }

  const onboardedBy = /^(.+) onboarded by (.+)$/i.exec(text);
  if (onboardedBy?.[1] && onboardedBy[2] && !/\bwas onboarded\b/i.test(text)) {
    return `${onboardedBy[1].trim()} was onboarded by ${onboardedBy[2].trim()}.`;
  }

  const onboarded = /^(.+) onboarded$/i.exec(text);
  if (onboarded?.[1] && !/\bwas onboarded\b/i.test(text)) {
    return `${onboarded[1].trim()} was onboarded.`;
  }

  return text;
}

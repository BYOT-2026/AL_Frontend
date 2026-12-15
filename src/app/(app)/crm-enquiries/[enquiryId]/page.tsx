import { CreateEnquiryPageClient } from "@/features/enquiry/components/create-enquiry-page-client";

export const instant = false;

type PageProps = {
  params: Promise<{ enquiryId: string }>;
};

export default async function CrmEnquiryDetailPage({ params }: PageProps) {
  const { enquiryId } = await params;
  return <CreateEnquiryPageClient enquiryId={enquiryId} />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry119Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Perspective" detail="Who is noticing?" />;
}
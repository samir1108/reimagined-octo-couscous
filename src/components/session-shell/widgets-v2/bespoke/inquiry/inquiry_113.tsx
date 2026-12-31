import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry113Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Meaning" detail="Who is noticing?" />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry107Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Reflect" detail="Who is noticing?" />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention195Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mindful 5" detail="Soften and return." />;
}
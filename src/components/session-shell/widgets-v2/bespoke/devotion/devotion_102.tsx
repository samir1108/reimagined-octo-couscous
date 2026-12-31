import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion102Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Offering" detail="One small turning." />;
}
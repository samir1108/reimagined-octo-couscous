import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion114Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Holy" detail="One small turning." />;
}
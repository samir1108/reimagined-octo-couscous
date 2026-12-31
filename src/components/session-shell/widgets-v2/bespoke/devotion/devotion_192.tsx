import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion192Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Blessing 5" detail="One small turning." />;
}
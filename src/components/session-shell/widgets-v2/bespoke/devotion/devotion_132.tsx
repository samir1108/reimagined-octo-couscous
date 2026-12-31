import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion132Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Blessing 2" detail="One small turning." />;
}
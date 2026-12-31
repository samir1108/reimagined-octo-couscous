import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion204Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Arati 6" detail="One small turning." />;
}
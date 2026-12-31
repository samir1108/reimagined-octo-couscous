import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion180Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mantra 5" detail="One small turning." />;
}
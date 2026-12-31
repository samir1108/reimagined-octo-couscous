import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion120Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mantra 2" detail="One small turning." />;
}
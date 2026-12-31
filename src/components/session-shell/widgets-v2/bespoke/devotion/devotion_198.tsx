import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion198Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ritual 5" detail="One small turning." />;
}
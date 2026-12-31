import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion138Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ritual 2" detail="One small turning." />;
}
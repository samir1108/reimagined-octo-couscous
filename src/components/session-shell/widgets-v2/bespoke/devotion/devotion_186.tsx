import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion186Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Chant 5" detail="One small turning." />;
}
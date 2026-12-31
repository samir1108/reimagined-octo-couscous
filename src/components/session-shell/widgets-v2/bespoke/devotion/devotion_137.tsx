import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion137Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Worship 2" detail="Offer it quietly." />;
}
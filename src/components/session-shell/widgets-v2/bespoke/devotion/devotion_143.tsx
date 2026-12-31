import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion143Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Puja 3" detail="Offer it quietly." />;
}
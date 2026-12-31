import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion203Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Puja 6" detail="Offer it quietly." />;
}
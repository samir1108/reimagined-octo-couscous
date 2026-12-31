import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion161Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Prayer 4" detail="Offer it quietly." />;
}
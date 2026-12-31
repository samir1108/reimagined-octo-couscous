import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion119Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ceremony" detail="Offer it quietly." />;
}
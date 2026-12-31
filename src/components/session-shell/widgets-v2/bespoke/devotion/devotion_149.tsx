import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion149Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Surrender 3" detail="Offer it quietly." />;
}
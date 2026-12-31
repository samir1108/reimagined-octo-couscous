import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion155Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Divine 3" detail="Offer it quietly." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom182Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Verse 5" detail="Keep one phrase." />;
}
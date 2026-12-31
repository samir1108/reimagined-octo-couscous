import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom202Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Verse 6" detail="Sit with the line." />;
}
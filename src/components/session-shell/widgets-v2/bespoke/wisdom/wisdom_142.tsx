import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom142Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Verse 3" detail="Sit with the line." />;
}
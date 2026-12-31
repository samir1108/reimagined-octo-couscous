import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion157Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Worship 3" detail="Repeat gently." />;
}
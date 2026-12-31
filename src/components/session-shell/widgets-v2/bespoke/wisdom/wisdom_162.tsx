import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom162Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Verse 4" detail="Let the meaning come to you." />;
}
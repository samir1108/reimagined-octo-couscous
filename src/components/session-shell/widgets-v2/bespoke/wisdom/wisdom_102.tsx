import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom102Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Verse" detail="Let the meaning come to you." />;
}
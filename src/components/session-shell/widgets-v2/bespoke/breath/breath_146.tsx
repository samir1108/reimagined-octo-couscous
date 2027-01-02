import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath146Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sigh Reset 3" detail="One breath at a time." />;
}
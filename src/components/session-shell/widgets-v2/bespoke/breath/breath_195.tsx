import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath195Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Hold Practice 5" detail="Let attention rest here." />;
}
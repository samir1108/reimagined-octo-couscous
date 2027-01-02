import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath135Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Hold Practice 2" detail="Let attention rest here." />;
}
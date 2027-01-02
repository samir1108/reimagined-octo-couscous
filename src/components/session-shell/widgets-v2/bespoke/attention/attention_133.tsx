import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention133Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Choiceless 2" detail="Let attention rest here." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention139Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sharp 2" detail="Let attention rest here." />;
}
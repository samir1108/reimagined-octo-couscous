import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention193Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Choiceless 5" detail="Let attention rest here." />;
}
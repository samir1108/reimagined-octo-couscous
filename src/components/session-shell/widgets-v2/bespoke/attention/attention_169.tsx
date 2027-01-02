import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention169Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Concentration 4" detail="Let attention rest here." />;
}
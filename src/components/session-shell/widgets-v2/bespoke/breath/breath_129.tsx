import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath129Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ocean Breath 2" detail="Let attention rest here." />;
}
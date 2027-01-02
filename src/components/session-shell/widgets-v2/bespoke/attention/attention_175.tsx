import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention175Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mindful 4" detail="Let attention rest here." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath159Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Wave 3" detail="Let attention rest here." />;
}
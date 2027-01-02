import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath153Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Quiet Breath 3" detail="Let attention rest here." />;
}
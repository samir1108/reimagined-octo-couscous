import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath123Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Box Breath 2" detail="Let attention rest here." />;
}
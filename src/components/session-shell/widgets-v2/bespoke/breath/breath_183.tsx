import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath183Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Box Breath 5" detail="Let attention rest here." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention163Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Witness 4" detail="Let attention rest here." />;
}
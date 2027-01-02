import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention151Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Trataka 3" detail="Let attention rest here." />;
}
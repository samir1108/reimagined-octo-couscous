import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration107Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Synthesize" detail="One line to keep." />;
}
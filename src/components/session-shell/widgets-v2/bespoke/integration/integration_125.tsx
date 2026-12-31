import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration125Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Complete 2" detail="One line to keep." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration149Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Consolidate 3" detail="One line to keep." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration197Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Whole 5" detail="One line to keep." />;
}
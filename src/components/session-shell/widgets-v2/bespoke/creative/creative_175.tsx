import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative175Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pattern 4" detail="Start with one mark." />;
}
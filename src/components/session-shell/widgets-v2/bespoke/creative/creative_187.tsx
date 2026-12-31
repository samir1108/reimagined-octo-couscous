import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative187Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Imagine 5" detail="Start with one mark." />;
}
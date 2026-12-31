import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative109Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Express" detail="Start with one mark." />;
}
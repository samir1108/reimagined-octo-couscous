import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative151Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Design 3" detail="Start with one mark." />;
}
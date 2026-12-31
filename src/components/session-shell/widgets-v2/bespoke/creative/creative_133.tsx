import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative133Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Color 2" detail="Start with one mark." />;
}
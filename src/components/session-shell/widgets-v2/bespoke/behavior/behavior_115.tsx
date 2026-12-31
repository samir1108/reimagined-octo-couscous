import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior115Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Effort" detail="Name the next step." />;
}
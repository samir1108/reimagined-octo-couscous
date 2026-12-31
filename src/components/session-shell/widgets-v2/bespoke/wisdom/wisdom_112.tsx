import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom112Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Truth" detail="Sit with the line." />;
}
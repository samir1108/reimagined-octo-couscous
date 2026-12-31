import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom136Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Wisdom 2" detail="Sit with the line." />;
}
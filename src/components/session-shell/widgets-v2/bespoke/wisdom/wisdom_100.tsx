import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom100Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Teaching" detail="Sit with the line." />;
}
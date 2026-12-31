import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom160Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Teaching 4" detail="Sit with the line." />;
}
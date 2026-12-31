import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom179Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Master 4" detail="Read it twice." />;
}
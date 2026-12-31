import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom107Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Read" detail="Read it twice." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom167Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Read 4" detail="Read it twice." />;
}
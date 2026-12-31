import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom125Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Text 2" detail="Read it twice." />;
}
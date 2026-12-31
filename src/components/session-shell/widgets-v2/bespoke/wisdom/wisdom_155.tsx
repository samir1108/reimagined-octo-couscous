import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom155Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Understanding 3" detail="Read it twice." />;
}
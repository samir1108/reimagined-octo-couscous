import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom131Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Way 2" detail="Read it twice." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior197Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Choice 5" detail="One clear action." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior101Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Action" detail="One clear action." />;
}
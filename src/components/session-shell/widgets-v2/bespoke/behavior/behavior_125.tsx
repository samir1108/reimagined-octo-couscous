import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior125Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Trigger 2" detail="One clear action." />;
}
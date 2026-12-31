import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior185Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Trigger 5" detail="One clear action." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior113Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Goal" detail="One clear action." />;
}
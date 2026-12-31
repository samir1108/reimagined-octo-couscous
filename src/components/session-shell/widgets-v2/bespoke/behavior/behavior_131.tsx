import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior131Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Momentum 2" detail="One clear action." />;
}
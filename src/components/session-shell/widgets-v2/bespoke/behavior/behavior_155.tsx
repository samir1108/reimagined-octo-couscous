import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior155Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Effort 3" detail="One clear action." />;
}
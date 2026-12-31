import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior151Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Momentum 3" detail="Name the next step." />;
}
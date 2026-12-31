import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior103Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Commitment" detail="Name the next step." />;
}
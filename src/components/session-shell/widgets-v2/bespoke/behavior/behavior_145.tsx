import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior145Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Trigger 3" detail="Name the next step." />;
}
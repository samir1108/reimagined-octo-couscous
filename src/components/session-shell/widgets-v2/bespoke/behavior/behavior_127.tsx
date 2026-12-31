import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior127Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Routine 2" detail="Name the next step." />;
}
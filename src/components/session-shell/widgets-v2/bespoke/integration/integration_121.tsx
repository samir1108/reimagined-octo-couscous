import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration121Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Seal 2" detail="Carry one thing forward." />;
}
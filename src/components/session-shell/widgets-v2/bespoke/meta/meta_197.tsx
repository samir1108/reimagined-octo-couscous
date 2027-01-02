import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta197Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Space 5" detail="How should this sit?" />;
}
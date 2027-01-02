import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta149Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Theme 3" detail="How should this sit?" />;
}
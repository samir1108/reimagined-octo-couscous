import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta167Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Preferences 4" detail="How should this sit?" />;
}
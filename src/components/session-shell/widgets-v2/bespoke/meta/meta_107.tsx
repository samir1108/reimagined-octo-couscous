import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta107Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Preferences" detail="How should this sit?" />;
}
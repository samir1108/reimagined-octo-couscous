import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta173Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Structure 4" detail="How should this sit?" />;
}
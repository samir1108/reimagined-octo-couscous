import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound149Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Silence 3" detail="Let the tone arrive." />;
}
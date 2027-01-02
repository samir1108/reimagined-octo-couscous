import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound155Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Vibration 3" detail="Let the tone arrive." />;
}
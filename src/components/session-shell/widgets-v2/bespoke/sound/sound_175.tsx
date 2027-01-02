import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound175Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Vibration 4" detail="Sound is already here." />;
}
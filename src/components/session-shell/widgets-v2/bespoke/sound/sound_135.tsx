import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound135Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Vibration 2" detail="Hear, then rest." />;
}
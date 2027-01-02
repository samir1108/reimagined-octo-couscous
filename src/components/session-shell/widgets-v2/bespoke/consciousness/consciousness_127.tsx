import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness127Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Noticer 2" detail="Notice the notice." />;
}
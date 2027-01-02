import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath162Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Slow Inhale 4" detail="Notice the next breath." />;
}
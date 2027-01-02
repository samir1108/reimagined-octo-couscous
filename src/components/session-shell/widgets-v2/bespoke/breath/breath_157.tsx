import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath157Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pace 3" detail="Stay a moment longer." />;
}
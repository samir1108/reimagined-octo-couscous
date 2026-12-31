import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom116Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Wisdom" detail="Keep one phrase." />;
}
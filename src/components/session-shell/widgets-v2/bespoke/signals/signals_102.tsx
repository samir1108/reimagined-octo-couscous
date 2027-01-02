import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals102Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Breath Rate" detail="No interpretation." />;
}
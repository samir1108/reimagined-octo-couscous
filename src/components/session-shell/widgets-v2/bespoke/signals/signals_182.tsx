import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals182Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Breath Rate 5" detail="Notice the trend." />;
}
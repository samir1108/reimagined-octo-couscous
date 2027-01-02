import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals122Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Breath Rate 2" detail="Notice the trend." />;
}
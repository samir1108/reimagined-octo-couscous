import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals128Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Calm 2" detail="Notice the trend." />;
}
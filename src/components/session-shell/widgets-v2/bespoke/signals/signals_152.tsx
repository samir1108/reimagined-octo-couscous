import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals152Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Track 3" detail="Notice the trend." />;
}
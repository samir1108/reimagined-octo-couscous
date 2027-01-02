import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals194Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Read 5" detail="Notice the trend." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals146Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Energy 3" detail="Notice the trend." />;
}
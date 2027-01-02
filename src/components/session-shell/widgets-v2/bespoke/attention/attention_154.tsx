import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention154Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bare Attention 3" detail="Notice the next breath." />;
}
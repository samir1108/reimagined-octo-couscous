import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath192Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sun Breath 5" detail="Notice the next breath." />;
}
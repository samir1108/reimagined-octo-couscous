import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention142Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Notice 3" detail="Notice the next breath." />;
}
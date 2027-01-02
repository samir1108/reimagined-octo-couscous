import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention160Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Focus 4" detail="Notice the next breath." />;
}
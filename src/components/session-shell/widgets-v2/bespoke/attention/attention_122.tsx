import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention122Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Notice 2" detail="Nothing to force." />;
}
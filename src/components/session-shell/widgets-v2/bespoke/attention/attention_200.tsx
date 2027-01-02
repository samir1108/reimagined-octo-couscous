import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention200Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Focus 6" detail="Nothing to force." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention128Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Stillness 2" detail="Nothing to force." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention188Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Stillness 5" detail="Nothing to force." />;
}
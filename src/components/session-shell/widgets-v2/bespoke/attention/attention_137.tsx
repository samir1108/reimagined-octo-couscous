import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention137Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Awake 2" detail="Stay a moment longer." />;
}
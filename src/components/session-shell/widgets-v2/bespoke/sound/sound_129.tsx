import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound129Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Silence 2" detail="Hear, then rest." />;
}
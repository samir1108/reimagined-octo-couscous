import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior202Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Micro Act 6" detail="Small, done today." />;
}
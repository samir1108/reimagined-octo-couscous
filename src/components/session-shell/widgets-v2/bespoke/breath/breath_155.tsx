import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath155Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Hold Practice 3" detail="Soften and return." />;
}
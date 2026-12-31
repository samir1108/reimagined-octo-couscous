import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative170Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Art 4" detail="Shape what has no words." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration100Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Summary" detail="Seal what matters." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration130Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Harvest 2" detail="Seal what matters." />;
}
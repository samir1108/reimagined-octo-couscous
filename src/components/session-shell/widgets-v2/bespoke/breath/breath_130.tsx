import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath130Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Fire Breath 2" detail="Nothing to force." />;
}
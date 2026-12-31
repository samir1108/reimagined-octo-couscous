import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior169Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Discipline 4" detail="Name the next step." />;
}
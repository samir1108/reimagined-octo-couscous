import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior109Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Discipline" detail="Name the next step." />;
}
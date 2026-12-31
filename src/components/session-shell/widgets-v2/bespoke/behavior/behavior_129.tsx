import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior129Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Discipline 2" detail="Do it without commentary." />;
}
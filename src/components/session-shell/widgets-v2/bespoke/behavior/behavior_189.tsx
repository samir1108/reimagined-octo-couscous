import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior189Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Discipline 5" detail="Do it without commentary." />;
}
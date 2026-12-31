import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration165Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Complete 4" detail="The sitting is complete." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior177Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Choice 4" detail="Do it without commentary." />;
}
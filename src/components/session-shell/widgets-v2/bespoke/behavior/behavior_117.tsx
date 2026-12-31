import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior117Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Choice" detail="Do it without commentary." />;
}
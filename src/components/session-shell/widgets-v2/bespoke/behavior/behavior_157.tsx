import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior157Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Choice 3" detail="Name the next step." />;
}
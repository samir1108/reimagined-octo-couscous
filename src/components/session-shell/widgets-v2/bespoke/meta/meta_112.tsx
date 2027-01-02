import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta112Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Format" detail="Shape the container." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta154Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Container 3" detail="Shape the container." />;
}
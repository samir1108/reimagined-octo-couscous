import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta160Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Duration 4" detail="Shape the container." />;
}
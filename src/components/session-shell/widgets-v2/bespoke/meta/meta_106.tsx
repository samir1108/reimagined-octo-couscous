import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta106Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Settings" detail="Shape the container." />;
}
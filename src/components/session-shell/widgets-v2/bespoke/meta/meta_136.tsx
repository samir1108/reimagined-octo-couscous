import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta136Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Shell 2" detail="Shape the container." />;
}
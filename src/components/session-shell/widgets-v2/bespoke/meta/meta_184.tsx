import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta184Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pause 5" detail="Shape the container." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta172Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Format 4" detail="Shape the container." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta190Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Style 5" detail="Shape the container." />;
}
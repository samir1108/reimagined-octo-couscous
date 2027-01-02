import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta194Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Container 5" detail="One preference at a time." />;
}
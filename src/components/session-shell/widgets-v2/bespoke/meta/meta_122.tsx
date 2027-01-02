import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta122Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ambient 2" detail="One preference at a time." />;
}
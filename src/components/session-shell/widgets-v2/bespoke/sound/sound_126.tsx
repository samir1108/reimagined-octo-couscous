import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound126Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ambient 2" detail="No need to name it." />;
}
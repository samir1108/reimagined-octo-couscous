import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound108Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Listening" detail="No need to name it." />;
}
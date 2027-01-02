import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound186Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ambient 5" detail="No need to name it." />;
}
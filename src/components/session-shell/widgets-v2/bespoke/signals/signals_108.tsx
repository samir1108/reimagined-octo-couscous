import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals108Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Calm" detail="No interpretation." />;
}
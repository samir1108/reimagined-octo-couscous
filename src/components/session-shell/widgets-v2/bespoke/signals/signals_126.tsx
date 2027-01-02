import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals126Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Energy 2" detail="No interpretation." />;
}
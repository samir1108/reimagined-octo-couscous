import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound138Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Chord 2" detail="No need to name it." />;
}
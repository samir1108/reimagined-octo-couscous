import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound168Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Listening 4" detail="No need to name it." />;
}
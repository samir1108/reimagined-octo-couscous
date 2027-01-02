import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound180Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Tone 5" detail="No need to name it." />;
}
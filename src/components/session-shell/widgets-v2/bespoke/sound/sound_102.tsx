import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound102Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Hum" detail="No need to name it." />;
}
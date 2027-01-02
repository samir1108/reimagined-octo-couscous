import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta127Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Preferences 2" detail="Choose the shape of practice." />;
}
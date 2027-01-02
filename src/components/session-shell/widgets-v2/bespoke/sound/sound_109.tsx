import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound109Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Silence" detail="Sound is already here." />;
}
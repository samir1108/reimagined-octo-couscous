import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound115Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Vibration" detail="Sound is already here." />;
}
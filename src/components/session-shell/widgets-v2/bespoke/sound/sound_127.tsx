import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound127Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Soundscape 2" detail="Sound is already here." />;
}
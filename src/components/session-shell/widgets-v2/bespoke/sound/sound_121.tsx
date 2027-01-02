import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound121Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Chant 2" detail="Sound is already here." />;
}
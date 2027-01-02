import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound199Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Scale 5" detail="Sound is already here." />;
}
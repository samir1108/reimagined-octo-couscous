import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound181Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Chant 5" detail="Sound is already here." />;
}
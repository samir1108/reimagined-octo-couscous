import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound151Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Rhythm 3" detail="Sound is already here." />;
}
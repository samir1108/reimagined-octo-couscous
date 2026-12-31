import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative139Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Play 2" detail="Start with one mark." />;
}
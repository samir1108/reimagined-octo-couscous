import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative165Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Compose 4" detail="Play without a goal." />;
}
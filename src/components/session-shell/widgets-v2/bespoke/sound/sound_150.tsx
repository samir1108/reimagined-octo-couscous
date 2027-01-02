import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound150Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Music 3" detail="No need to name it." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta189Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Theme 5" detail="Make it fit your life." />;
}
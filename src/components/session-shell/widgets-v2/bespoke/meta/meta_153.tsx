import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta153Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Structure 3" detail="Make it fit your life." />;
}
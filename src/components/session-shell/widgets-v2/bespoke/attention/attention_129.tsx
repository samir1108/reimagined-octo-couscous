import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention129Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Concentration 2" detail="Soften and return." />;
}
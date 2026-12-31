import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion152Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Blessing 3" detail="Keep the thread." />;
}
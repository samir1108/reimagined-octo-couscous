import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion185Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Japa 5" detail="Offer it quietly." />;
}
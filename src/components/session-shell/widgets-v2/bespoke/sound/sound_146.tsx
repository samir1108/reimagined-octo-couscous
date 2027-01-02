import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound146Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ambient 3" detail="Follow the fading edge." />;
}
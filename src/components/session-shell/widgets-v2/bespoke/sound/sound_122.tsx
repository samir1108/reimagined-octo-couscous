import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound122Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Hum 2" detail="Follow the fading edge." />;
}
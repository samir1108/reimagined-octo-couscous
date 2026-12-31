import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration141Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Seal 3" detail="The sitting is complete." />;
}
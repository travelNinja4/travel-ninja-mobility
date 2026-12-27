/**
 * Gender choices for forms, as the API accepts them
 *
 */

import type { Gender } from "@/utils/authApi";

export const genderOptions = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
] as const satisfies readonly { value: Gender; label: string }[];

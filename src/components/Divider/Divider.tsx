/**
 * Horizontal rule with an optional centred label
 *
 * @example
 * ```tsx
 * import Divider from "@/components/Divider";
 *
 * export default function Screen() {
 *   return <Divider label="or" />;
 * }
 * ```
 */

import { Text, View } from "react-native";

import { styles } from "./Divider.styles";

/**
 * Define the props available for the Divider component.
 */
interface DividerProps {
  label?: string;
}

export default function Divider({ label }: DividerProps) {
  return (
    <View style={styles.container} testID="DividerTest">
      <View style={styles.line} />
      {label ? (
        <>
          <Text style={styles.label}>{label}</Text>
          <View style={styles.line} />
        </>
      ) : null}
    </View>
  );
}

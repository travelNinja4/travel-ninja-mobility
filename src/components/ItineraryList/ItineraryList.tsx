/**
 * Day-by-day tour itinerary shown as a vertical timeline
 *
 * @example
 * ```tsx
 * import ItineraryList from "@/components/ItineraryList";
 *
 * <ItineraryList days={tour.itinerary} />
 * ```
 */

import { SymbolView } from "expo-symbols";
import { Text, View } from "react-native";

import type { ItineraryDay } from "@/constants/mockTours";
import { tokens } from "@/constants/tokens";

import { PIN_SIZE, styles } from "./ItineraryList.styles";

/**
 * Define the props available for the ItineraryList component.
 */
interface ItineraryListProps {
  days: readonly ItineraryDay[];
}

export default function ItineraryList({ days }: ItineraryListProps) {
  return (
    <View testID="ItineraryListTest">
      {days.map((day, i) => {
        const isLast = i === days.length - 1;
        return (
          // Index key: days have no id and the list never reorders.
          <View key={i} style={styles.row}>
            <View style={styles.rail}>
              <View style={styles.marker}>
                <Text style={styles.markerText}>{i + 1}</Text>
              </View>
              {isLast ? null : <View style={styles.line} />}
            </View>
            <View style={[styles.body, !isLast && styles.bodySpaced]}>
              <Text style={styles.dayLabel}>Day {i + 1}</Text>
              <Text style={styles.title}>{day.title}</Text>
              <View style={styles.location}>
                <SymbolView
                  name={{ ios: "mappin.and.ellipse", android: "location_on", web: "location_on" }}
                  size={PIN_SIZE}
                  tintColor={tokens["color-text-muted"]}
                  accessible={false}
                />
                <Text style={styles.locationText}>{day.location}</Text>
              </View>
              <Text style={styles.description}>{day.description}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

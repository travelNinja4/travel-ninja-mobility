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

import { tokens } from "@/constants/tokens";
import type { ItineraryDay } from "@/utils/toursApi";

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
        const number = day.day ?? i + 1;
        return (
          // Index key: days have no id and the list never reorders.
          <View key={i} style={styles.row}>
            <View style={styles.rail}>
              <View style={styles.marker}>
                <Text style={styles.markerText}>{number}</Text>
              </View>
              {isLast ? null : <View style={styles.line} />}
            </View>
            <View style={[styles.body, !isLast && styles.bodySpaced]}>
              <Text style={styles.dayLabel}>Day {number}</Text>
              {day.title ? <Text style={styles.title}>{day.title}</Text> : null}
              {day.location ? (
                <View style={styles.location}>
                  <SymbolView
                    name={{ ios: "mappin.and.ellipse", android: "location_on", web: "location_on" }}
                    size={PIN_SIZE}
                    tintColor={tokens["color-text-muted"]}
                    accessible={false}
                  />
                  <Text style={styles.locationText}>{day.location}</Text>
                </View>
              ) : null}
              {day.description ? <Text style={styles.description}>{day.description}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

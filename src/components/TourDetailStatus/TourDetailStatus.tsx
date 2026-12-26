/**
 * Tour screen while details load or after they fail to load
 *
 * Laid out like the top of TourDetail, so when the tapped card's photo, title
 * and price are known they show at once and stay put as the rest arrives.
 *
 * @example
 * ```tsx
 * import TourDetailStatus from "@/components/TourDetailStatus";
 *
 * <TourDetailStatus preview={preview} error={error} onRetry={retry} onBack={router.back} />
 * ```
 */

import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Button from "@/components/Button";
import { getHeroHeight, styles as detailStyles } from "@/components/TourDetail/TourDetail.styles";
import TourGallery from "@/components/TourGallery";
import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { formatInr } from "@/utils/formatInr";
import type { TourSummary } from "@/utils/toursApi";
import { useWindowWidth } from "@/utils/useWindowWidth";

import { styles } from "./TourDetailStatus.styles";

/**
 * Define the props available for the TourDetailStatus component.
 */
interface TourDetailStatusProps {
  /** What is already known about the tour, e.g. from the card that was tapped. */
  preview?: TourSummary;
  /** Shown with a retry button in place of the spinner. */
  error?: string;
  onRetry: () => void;
  onBack: () => void;
}

export default function TourDetailStatus({
  preview,
  error,
  onRetry,
  onBack,
}: TourDetailStatusProps) {
  const width = useWindowWidth();
  const insets = useSafeAreaInsets();
  const isWide = width >= layout.wideMinWidth;

  return (
    <View style={detailStyles.root} testID="TourDetailStatusTest">
      <ScrollView contentContainerStyle={detailStyles.scrollContent}>
        <TourGallery
          images={preview?.image ? [preview.image] : []}
          title={preview?.title ?? "Tour"}
          width={width}
          height={getHeroHeight(width, isWide)}
          topInset={insets.top}
          onBack={onBack}
        />
        <View style={[detailStyles.columns, isWide && detailStyles.columnsWide]}>
          <View style={[detailStyles.main, isWide && detailStyles.mainWide]}>
            {preview ? (
              <View style={detailStyles.summary}>
                <Text style={detailStyles.meta}>
                  {[preview.category, preview.destination].filter(Boolean).join(" · ")}
                </Text>
                <Text style={detailStyles.title} accessibilityRole="header">
                  {preview.title}
                </Text>
                <Text style={detailStyles.hostedBy}>{formatInr(preview.price)} per person</Text>
              </View>
            ) : null}
            <View style={styles.status} accessibilityLiveRegion="polite">
              {error ? (
                <>
                  <Text style={styles.error} role="alert">
                    {error}
                  </Text>
                  <Button variant="secondary" label="Try again" onPress={onRetry} />
                </>
              ) : (
                <ActivityIndicator
                  color={tokens["color-brand"]}
                  accessibilityLabel="Loading tour details"
                />
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

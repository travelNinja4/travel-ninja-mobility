/**
 * Tour detail screen: gallery, summary, key facts, about, itinerary, inclusions, policy and booking call to action
 *
 * Phones and tablets: one centred column with the booking bar pinned to the
 * bottom, as in the design. Wide web: content on the left and a booking card
 * on the right that stays in view while scrolling, so the call to action is
 * always visible without a full-width bar stretching across a desktop.
 *
 * @example
 * ```tsx
 * import TourDetail from "@/components/TourDetail";
 *
 * <TourDetail tour={tour} onBack={router.back} onSelectSeats={openSeatPicker} />
 * ```
 */

import * as Linking from "expo-linking";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { type ReactNode, useRef } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  Share,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import BookingPanel from "@/components/BookingPanel";
import ItineraryList from "@/components/ItineraryList";
import TourGallery, { type TourGalleryHandle } from "@/components/TourGallery";
import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { useFavoritesStore, useIsFavorite } from "@/store/favorites";
import { formatDate } from "@/utils/formatDate";
import { isBookable, type Tour } from "@/utils/toursApi";
import { useWindowWidth } from "@/utils/useWindowWidth";

import { getHeroHeight, LIST_ICON_SIZE, STAR_SIZE, styles } from "./TourDetail.styles";

/**
 * Define the props available for the TourDetail component.
 */
interface TourDetailProps {
  tour: Tour;
  onBack: () => void;
  onSelectSeats: (tour: Tour) => void;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

function BulletList({ items, included }: { items: readonly string[]; included: boolean }) {
  return (
    <View style={styles.bullets}>
      {items.map((item, i) => (
        // Index key: the agency can list the same thing twice, and the list never reorders.
        <View key={i} style={styles.bullet}>
          <SymbolView
            name={
              included
                ? { ios: "checkmark", android: "check", web: "check" }
                : { ios: "xmark", android: "close", web: "close" }
            }
            size={LIST_ICON_SIZE}
            tintColor={included ? tokens["color-success"] : tokens["color-danger"]}
            accessible={false}
          />
          <Text style={styles.bulletText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

/** Shown for a date the agency has not set. */
const NO_DATE = "To be announced";

async function shareTour(tour: Tour) {
  const url = Linking.createURL(`/tours/${tour.id}`);
  try {
    await Share.share({ title: tour.title, message: `${tour.title} on TravelNinja\n${url}`, url });
  } catch {
    // Browsers without the Web Share API: copy the link instead.
    if (Platform.OS === "web") await navigator.clipboard?.writeText(url).catch(() => {});
  }
}

export default function TourDetail({ tour, onBack, onSelectSeats }: TourDetailProps) {
  const width = useWindowWidth();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const galleryRef = useRef<TourGalleryHandle>(null);
  const isSaved = useIsFavorite(tour.id);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);

  const isWide = width >= layout.wideMinWidth;
  const isTablet = width >= layout.tabletMinWidth;
  const days = `${tour.durationDays} ${tour.durationDays === 1 ? "day" : "days"}`;
  const departure = tour.departureDate ? formatDate(tour.departureDate) : NO_DATE;
  const returning = tour.returnDate ? formatDate(tour.returnDate) : NO_DATE;
  const bookable = isBookable(tour);

  const showPhoto = (index: number) => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    galleryRef.current?.scrollToIndex(index);
  };

  const booking = (variant: "bar" | "card") => (
    <BookingPanel
      variant={variant}
      price={tour.price}
      seatsLeft={tour.seatsLeft}
      dates={bookable ? `${departure} – ${returning}` : undefined}
      unavailableLabel={bookable ? undefined : "Dates coming soon"}
      bottomInset={insets.bottom}
      onSelectSeats={() => onSelectSeats(tour)}
    />
  );

  return (
    <View style={styles.root} testID="TourDetailTest">
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TourGallery
          ref={galleryRef}
          images={tour.gallery}
          title={tour.title}
          width={width}
          height={getHeroHeight(width, isWide)}
          topInset={insets.top}
          isSaved={isSaved}
          onBack={onBack}
          onToggleSave={() => toggleFavorite(tour.id)}
          onShare={() => void shareTour(tour)}
        />

        <View style={[styles.columns, isWide && styles.columnsWide]}>
          <View style={[styles.main, isWide && styles.mainWide]}>
            <View style={styles.summary}>
              <Text style={styles.meta}>
                {[tour.category, tour.destination].filter(Boolean).join(" · ")}
              </Text>
              <Text style={styles.title} accessibilityRole="header">
                {tour.title}
              </Text>
              <View style={styles.summaryRow}>
                <View style={styles.rating}>
                  <SymbolView
                    name={{ ios: "star.fill", android: "star", web: "star" }}
                    size={STAR_SIZE}
                    tintColor={tokens["color-rating"]}
                    accessible={false}
                  />
                  <Text style={styles.ratingText}>
                    {tour.rating.toFixed(1)}
                    {tour.reviewCount === undefined ? "" : ` (${tour.reviewCount} reviews)`}
                  </Text>
                </View>
                {tour.seatsLeft > 0 ? (
                  <View style={styles.seatsBadge}>
                    <Text style={styles.seatsBadgeText}>
                      {tour.seatsLeft} {tour.seatsLeft === 1 ? "seat" : "seats"} left
                    </Text>
                  </View>
                ) : null}
              </View>
              {tour.agency || tour.guideName ? (
                <Text style={styles.hostedBy}>
                  {tour.agency ? (
                    <>
                      Hosted by <Text style={styles.hostedByStrong}>{tour.agency}</Text>
                    </>
                  ) : null}
                  {tour.agency && tour.guideName ? " · " : null}
                  {tour.guideName ? (
                    <>
                      Guide <Text style={styles.hostedByStrong}>{tour.guideName}</Text>
                    </>
                  ) : null}
                </Text>
              ) : null}
            </View>

            <View style={styles.facts}>
              <View style={[styles.factCell, isTablet && styles.factCellQuarter]}>
                <Fact label="Duration" value={days} />
              </View>
              <View style={[styles.factCell, isTablet && styles.factCellQuarter]}>
                <Fact label="Departure" value={departure} />
              </View>
              <View style={[styles.factCell, isTablet && styles.factCellQuarter]}>
                <Fact label="Return" value={returning} />
              </View>
              <View style={[styles.factCell, isTablet && styles.factCellQuarter]}>
                <Fact label="Capacity" value={`${tour.capacity} seats`} />
              </View>
            </View>

            {tour.description ? (
              <Section title="About">
                <Text style={styles.paragraph}>{tour.description}</Text>
              </Section>
            ) : null}

            {tour.gallery.length > 1 ? (
              <Section title="Photo gallery">
                <View style={styles.thumbs}>
                  {tour.gallery.map((uri, i) => (
                    <Pressable
                      key={uri}
                      onPress={() => showPhoto(i)}
                      accessibilityRole="button"
                      accessibilityLabel={`Show photo ${i + 1} of ${tour.gallery.length}`}
                      style={({ pressed }) => [styles.thumb, pressed && styles.pressed]}
                    >
                      <Image source={uri} style={styles.thumbImage} contentFit="cover" />
                    </Pressable>
                  ))}
                </View>
              </Section>
            ) : null}

            {tour.itinerary.length > 0 ? (
              <Section title="Itinerary">
                <ItineraryList days={tour.itinerary} />
              </Section>
            ) : null}

            {tour.inclusions.length + tour.exclusions.length > 0 ? (
              <View style={[styles.policyColumns, isTablet && styles.policyColumnsRow]}>
                {tour.inclusions.length > 0 ? (
                  <View style={styles.policyColumn}>
                    <Section title="What's included">
                      <BulletList items={tour.inclusions} included />
                    </Section>
                  </View>
                ) : null}
                {tour.exclusions.length > 0 ? (
                  <View style={styles.policyColumn}>
                    <Section title="Not included">
                      <BulletList items={tour.exclusions} included={false} />
                    </Section>
                  </View>
                ) : null}
              </View>
            ) : null}

            {tour.cancellationPolicy ? (
              <Section title="Cancellation policy">
                <Text style={styles.paragraph}>{tour.cancellationPolicy}</Text>
              </Section>
            ) : null}
          </View>

          {isWide ? <View style={styles.aside}>{booking("card")}</View> : null}
        </View>
      </ScrollView>

      {isWide ? null : booking("bar")}
    </View>
  );
}

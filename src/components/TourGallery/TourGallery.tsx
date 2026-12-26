/**
 * Swipeable hero photo carousel for a tour with page dots, counter and overlay back, save and share buttons
 *
 * Swipe on touch screens; on web, previous/next arrows are shown too because
 * a mouse can't swipe. Call `scrollToIndex` through `ref` to jump to a photo,
 * e.g. from a thumbnail grid.
 *
 * @example
 * ```tsx
 * import TourGallery, { type TourGalleryHandle } from "@/components/TourGallery";
 *
 * const gallery = useRef<TourGalleryHandle>(null);
 * <TourGallery ref={gallery} images={tour.gallery} title={tour.title} width={width} height={320}
 *   onBack={router.back} onToggleSave={toggle} onShare={share} />
 * ```
 */

import { Image } from "expo-image";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import {
  isValidElement,
  type ReactElement,
  type Ref,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";

import HeartIcon from "@/components/HeartIcon";
import { tokens } from "@/constants/tokens";

import { OVERLAY_ICON_SIZE, styles } from "./TourGallery.styles";

export interface TourGalleryHandle {
  scrollToIndex: (index: number) => void;
}

/**
 * Define the props available for the TourGallery component.
 */
interface TourGalleryProps {
  images: readonly string[];
  /** Used for the photos' accessibility labels. */
  title: string;
  /** Carousel width; the gallery is full-bleed so this is the window width. */
  width: number;
  height: number;
  /** Status-bar inset, so the overlay buttons clear the notch. */
  topInset?: number;
  isSaved?: boolean;
  onBack: () => void;
  /** Omit either to hide its button. */
  onToggleSave?: () => void;
  onShare?: () => void;
  ref?: Ref<TourGalleryHandle>;
}

function OverlayButton({
  icon,
  label,
  onPress,
  selected,
}: {
  /** A symbol name, or a ready-made icon element (e.g. the heart). */
  icon: SymbolViewProps["name"] | ReactElement;
  label: string;
  onPress: () => void;
  selected?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      hitSlop={6}
      style={({ pressed }) => [styles.overlayButton, pressed && styles.overlayButtonPressed]}
    >
      {isValidElement(icon) ? (
        icon
      ) : (
        <SymbolView
          name={icon}
          size={OVERLAY_ICON_SIZE}
          tintColor={selected ? tokens["color-danger"] : tokens["color-text"]}
          accessible={false}
        />
      )}
    </Pressable>
  );
}

export default function TourGallery({
  images,
  title,
  width,
  height,
  topInset = 0,
  isSaved = false,
  onBack,
  onToggleSave,
  onShare,
  ref,
}: TourGalleryProps) {
  const listRef = useRef<FlatList<string>>(null);
  const [index, setIndex] = useState(0);
  const count = images.length;
  const hasMany = count > 1;

  const scrollToIndex = (next: number) => {
    const clamped = Math.max(0, Math.min(count - 1, next));
    listRef.current?.scrollToOffset({ offset: clamped * width, animated: true });
    setIndex(clamped);
  };

  useImperativeHandle(ref, () => ({ scrollToIndex }));

  // onScroll rather than onMomentumScrollEnd: the latter never fires on web.
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width === 0) return;
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    if (next !== index && next >= 0 && next < count) setIndex(next);
  };

  return (
    <View style={[styles.container, { height }]} testID="TourGalleryTest">
      <FlatList
        ref={listRef}
        testID="TourGalleryList"
        data={images}
        keyExtractor={(uri) => uri}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={32}
        // Every page is exactly `width`, so FlatList can skip measuring.
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        // Re-centre the current photo if the window is resized.
        extraData={width}
        initialNumToRender={1}
        windowSize={3}
        renderItem={({ item, index: i }) => (
          <Image
            source={item}
            style={{ width, height }}
            contentFit="cover"
            transition={200}
            priority={i === 0 ? "high" : "normal"}
            accessibilityLabel={`${title}, photo ${i + 1} of ${count}`}
          />
        )}
      />

      <View style={[styles.topBar, { top: topInset + tokens["space-3"] }]} pointerEvents="box-none">
        <OverlayButton
          icon={{ ios: "chevron.left", android: "arrow_back", web: "arrow_back" }}
          label="Back"
          onPress={onBack}
        />
        <View style={styles.topBarEnd}>
          {onToggleSave ? (
            <OverlayButton
              icon={
                <HeartIcon
                  filled={isSaved}
                  size={OVERLAY_ICON_SIZE}
                  color={isSaved ? tokens["color-danger"] : tokens["color-text"]}
                />
              }
              label={isSaved ? "Remove from saved" : "Save tour"}
              onPress={onToggleSave}
              selected={isSaved}
            />
          ) : null}
          {onShare ? (
            <OverlayButton
              icon={{ ios: "square.and.arrow.up", android: "share", web: "share" }}
              label="Share tour"
              onPress={onShare}
            />
          ) : null}
        </View>
      </View>

      {hasMany && Platform.OS === "web" ? (
        <>
          {index > 0 ? (
            <View style={[styles.arrow, styles.arrowLeft]}>
              <OverlayButton
                icon={{ web: "chevron_left" }}
                label="Previous photo"
                onPress={() => scrollToIndex(index - 1)}
              />
            </View>
          ) : null}
          {index < count - 1 ? (
            <View style={[styles.arrow, styles.arrowRight]}>
              <OverlayButton
                icon={{ web: "chevron_right" }}
                label="Next photo"
                onPress={() => scrollToIndex(index + 1)}
              />
            </View>
          ) : null}
        </>
      ) : null}

      {hasMany ? (
        <>
          <View style={styles.dots} pointerEvents="none" accessible={false}>
            {images.map((uri, i) => (
              <View key={uri} style={[styles.dot, i === index && styles.dotActive]} />
            ))}
          </View>
          <View style={styles.counter} pointerEvents="none">
            <Text style={styles.counterText} testID="TourGalleryCounter">
              {index + 1}/{count}
            </Text>
          </View>
        </>
      ) : null}
    </View>
  );
}

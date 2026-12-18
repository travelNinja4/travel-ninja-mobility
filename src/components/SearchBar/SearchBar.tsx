/**
 * Rounded search input with a leading icon, clear button and an optional Search button for wide screens
 *
 * Phones submit with the keyboard's search key, so the Search button is only
 * worth its space on wide windows (`showSubmitButton`). Every other TextInput
 * prop (onFocus, onKeyPress, …) is passed straight through.
 *
 * @example
 * ```tsx
 * import SearchBar from "@/components/SearchBar";
 *
 * const [query, setQuery] = useState("");
 * <SearchBar
 *   value={query}
 *   onChangeText={setQuery}
 *   onSubmit={() => runSearch(query)}
 *   onClear={() => setQuery("")}
 * />
 * ```
 */

import { SymbolView } from "expo-symbols";
import { type Ref, useImperativeHandle, useRef, useState } from "react";
import {
  Pressable,
  Text,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
} from "react-native";

import { tokens } from "@/constants/tokens";

import { CLEAR_ICON_SIZE, SEARCH_ICON_SIZE, styles } from "./SearchBar.styles";

/**
 * Define the props available for the SearchBar component.
 */
export interface SearchBarProps extends Omit<
  TextInputProps,
  "style" | "value" | "onChangeText" | "onSubmitEditing"
> {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  /** Adds a "Search" button inside the field. Meant for wide windows. */
  showSubmitButton?: boolean;
  /** Suggestions are showing; announced to screen readers. */
  expanded?: boolean;
  ref?: Ref<TextInputInstance>;
  testID?: string;
}

export default function SearchBar({
  value,
  onChangeText,
  onSubmit,
  onClear,
  showSubmitButton = false,
  expanded = false,
  placeholder = "Search destinations or tours",
  ref,
  onFocus,
  onBlur,
  testID = "SearchBarTest",
  ...inputProps
}: SearchBarProps) {
  const inputRef = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);
  useImperativeHandle(ref, () => inputRef.current as TextInputInstance);

  const hasValue = value.length > 0;

  return (
    <Pressable
      onPress={() => inputRef.current?.focus()}
      accessible={false}
      style={[styles.field, showSubmitButton && styles.fieldWide, focused && styles.fieldFocused]}
      testID={testID}
    >
      <SymbolView
        name={{ ios: "magnifyingglass", android: "search", web: "search" }}
        size={SEARCH_ICON_SIZE}
        tintColor={tokens["color-text-secondary"]}
        accessible={false}
      />

      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        placeholder={placeholder}
        placeholderTextColor={tokens["color-text-muted"]}
        cursorColor={tokens["color-brand"]}
        selectionColor={tokens["color-brand"]}
        returnKeyType="search"
        enterKeyHint="search"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        // Drop the keyboard on "search" so the results below are visible.
        submitBehavior="blurAndSubmit"
        accessibilityLabel="Search tours"
        accessibilityState={{ expanded }}
        style={styles.input}
        testID={`${testID}-input`}
        {...inputProps}
      />

      {hasValue ? (
        <Pressable
          onPress={() => {
            onClear();
            inputRef.current?.focus();
          }}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={8}
          style={({ pressed }) => [styles.clear, pressed && styles.pressed]}
          testID={`${testID}-clear`}
        >
          <SymbolView
            name={{ ios: "xmark", android: "close", web: "close" }}
            size={CLEAR_ICON_SIZE}
            tintColor={tokens["color-text-secondary"]}
            accessible={false}
          />
        </Pressable>
      ) : null}

      {showSubmitButton ? (
        <Pressable
          onPress={onSubmit}
          disabled={!value.trim()}
          accessibilityRole="button"
          accessibilityLabel="Search"
          style={({ pressed }) => [styles.submit, pressed && styles.submitPressed]}
          testID={`${testID}-submit`}
        >
          <Text style={styles.submitText}>Search</Text>
        </Pressable>
      ) : null}
    </Pressable>
  );
}

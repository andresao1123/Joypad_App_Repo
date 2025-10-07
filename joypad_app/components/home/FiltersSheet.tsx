import { ThemedText } from "@/components/ThemedText";
import BottomSheet from "@/components/ui/BottomSheet";
import Chip from "@/components/ui/Chip";

import { RawgFilters } from "@/types/api/Games";
import React, { useMemo } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface FiltersSheetProps {
  visible: boolean;
  onClose: () => void;
  value: RawgFilters;
  onChange: (next: RawgFilters) => void;
}

const PLATFORM_PRESETS = [
  { id: 4, name: "PC" },
  { id: 187, name: "PS5" },
  { id: 18, name: "PS4" },
  { id: 1, name: "Xbox One" },
  { id: 186, name: "Xbox Series" },
  { id: 7, name: "Switch" },
  { id: 3, name: "iOS" },
  { id: 21, name: "Android" },
];

const GENRE_PRESETS = [
  { slug: "action", name: "Action" },
  { slug: "adventure", name: "Adventure" },
  { slug: "indie", name: "Indie" },
  { slug: "rpg", name: "RPG" },
  { slug: "strategy", name: "Strategy" },
  { slug: "shooter", name: "Shooter" },
  { slug: "sports", name: "Sports" },
  { slug: "racing", name: "Racing" },
];

const METACRITIC_PRESETS = [
  { key: "90,100", label: "90 - 100" },
  { key: "80,89", label: "80 - 89" },
  { key: "70,79", label: "70 - 79" },
  { key: "60,69", label: "60 - 69" },
];

const STORE_PRESETS = [
  { id: 1, name: "Steam" },
  { id: 2, name: "PlayStation Store" },
  { id: 3, name: "Xbox Store" },
  { id: 4, name: "App Store" },
  { id: 5, name: "GOG" },
  { id: 6, name: "Nintendo Store" },
  { id: 8, name: "Google Play" },
  { id: 11, name: "Epic Games" },
];

const TAG_PRESETS = [
  { slug: "singleplayer", name: "Singleplayer" },
  { slug: "multiplayer", name: "Multiplayer" },
  { slug: "co-op", name: "Co-op" },
  { slug: "open-world", name: "Open World" },
  { slug: "first-person", name: "First Person" },
  { slug: "third-person", name: "Third Person" },
  { slug: "survival", name: "Survival" },
  { slug: "roguelike", name: "Roguelike" },
  { slug: "souls-like", name: "Soulslike" },
  { slug: "horror", name: "Horror" },
  { slug: "story-rich", name: "Story Rich" },
  { slug: "pixel-graphics", name: "Pixel Graphics" },
];

export default function FiltersSheet({
  visible,
  onClose,
  value,
  onChange,
}: FiltersSheetProps) {
  const safeAreaInsets = useSafeAreaInsets();

  const platformIdSet = useMemo(
    () => new Set(value.platformIds || []),
    [value.platformIds]
  );
  const genreSlugSet = useMemo(
    () => new Set(value.genreSlugs || []),
    [value.genreSlugs]
  );
  const storeIdSet = useMemo(
    () => new Set(value.storeIds || []),
    [value.storeIds]
  );
  const tagSlugSet = useMemo(
    () => new Set(value.tagSlugs || []),
    [value.tagSlugs]
  );

  const datePresets = useMemo(() => {
    const formatDate = (d: Date) => d.toISOString().slice(0, 10);

    const now = new Date();

    const last30Start = new Date(now);
    last30Start.setDate(now.getDate() - 30);

    const thisYearStart = new Date(now.getFullYear(), 0, 1);
    const thisYearEnd = new Date(now.getFullYear(), 11, 31);

    const lastYearStart = new Date(now.getFullYear() - 1, 0, 1);
    const lastYearEnd = new Date(now.getFullYear() - 1, 11, 31);

    const next30End = new Date(now);
    next30End.setDate(now.getDate() + 30);

    const last5YearsStart = new Date(now.getFullYear() - 5, 0, 1);

    return [
      {
        key: `${formatDate(last30Start)},${formatDate(now)}`,
        label: "Last 30 days",
      },
      {
        key: `${formatDate(thisYearStart)},${formatDate(thisYearEnd)}`,
        label: "This year",
      },
      {
        key: `${formatDate(lastYearStart)},${formatDate(lastYearEnd)}`,
        label: "Last year",
      },
      {
        key: `${formatDate(now)},${formatDate(next30End)}`,
        label: "Next 30 days",
      },
      {
        key: `${formatDate(last5YearsStart)},${formatDate(now)}`,
        label: "Last 5 years",
      },
    ];
  }, []);

  const togglePlatform = (id: number) => {
    const next = new Set(platformIdSet);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange({ ...value, platformIds: Array.from(next) });
  };

  const toggleGenre = (slug: string) => {
    const next = new Set(genreSlugSet);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    onChange({ ...value, genreSlugs: Array.from(next) });
  };

  const toggleMetacritic = (range: string) => {
    onChange({
      ...value,
      metacriticRange: value.metacriticRange === range ? undefined : range,
    });
  };

  const toggleStore = (id: number) => {
    const next = new Set(storeIdSet);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange({ ...value, storeIds: Array.from(next) });
  };

  const toggleTag = (slug: string) => {
    const next = new Set(tagSlugSet);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    onChange({ ...value, tagSlugs: Array.from(next) });
  };

  const toggleDates = (range: string) => {
    onChange({
      ...value,
      datesRange: value.datesRange === range ? undefined : range,
    });
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <ScrollView
        contentContainerStyle={{
          paddingBottom: 16 + safeAreaInsets.bottom + 24,
        }}
      >
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Platforms
        </ThemedText>
        <View style={styles.rowWrap}>
          {PLATFORM_PRESETS.map((p) => (
            <Chip
              key={p.id}
              label={p.name}
              selected={platformIdSet.has(p.id)}
              onToggle={() => togglePlatform(p.id)}
            />
          ))}
        </View>

        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Genres
        </ThemedText>
        <View style={styles.rowWrap}>
          {GENRE_PRESETS.map((g) => (
            <Chip
              key={g.slug}
              label={g.name}
              selected={genreSlugSet.has(g.slug)}
              onToggle={() => toggleGenre(g.slug)}
            />
          ))}
        </View>

        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Metacritic
        </ThemedText>
        <View style={styles.rowWrap}>
          {METACRITIC_PRESETS.map((m) => (
            <Chip
              key={m.key}
              label={m.label}
              selected={value.metacriticRange === m.key}
              onToggle={() => toggleMetacritic(m.key)}
            />
          ))}
        </View>

        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Stores
        </ThemedText>
        <View style={styles.rowWrap}>
          {STORE_PRESETS.map((s) => (
            <Chip
              key={s.id}
              label={s.name}
              selected={storeIdSet.has(s.id)}
              onToggle={() => toggleStore(s.id)}
            />
          ))}
        </View>

        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Tags
        </ThemedText>
        <View style={styles.rowWrap}>
          {TAG_PRESETS.map((t) => (
            <Chip
              key={t.slug}
              label={t.name}
              selected={tagSlugSet.has(t.slug)}
              onToggle={() => toggleTag(t.slug)}
            />
          ))}
        </View>

        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Release dates
        </ThemedText>
        <View style={styles.rowWrap}>
          {datePresets.map((d) => (
            <Chip
              key={d.key}
              label={d.label}
              selected={value.datesRange === d.key}
              onToggle={() => toggleDates(d.key)}
            />
          ))}
        </View>
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 18,
    marginBottom: 8,
  },
  rowWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 16,
  },
});

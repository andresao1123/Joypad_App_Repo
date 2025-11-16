import useColors from "@/hooks/useColors";
import { Category } from "@/models/category";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { ThemedText } from "@/components/ThemedText";

interface CategoryAutocompleteProps {
  categories: Category[];
  selectedCategoryId: number | null;
  queryValue: string;
  onQueryChange: (text: string) => void;
  onCategorySelect: (category: Category) => void;
  placeholder?: string;
  label?: string;
  errorText?: string;
}

export default function CategoryAutocomplete({
  categories,
  selectedCategoryId,
  queryValue,
  onQueryChange,
  onCategorySelect,
  placeholder = "Search or create category",
  label,
  errorText,
}: CategoryAutocompleteProps) {
  const colors = useColors();
  const [isOpen, setIsOpen] = useState(false);

  const filteredCategories = useMemo(() => {
    if (!queryValue.trim()) {
      return categories.slice(0, 8);
    }

    const lowerQuery = queryValue.toLowerCase();

    return categories
      .filter((category) => {
        return category.name.toLowerCase().includes(lowerQuery);
      })
      .slice(0, 8);
  }, [categories, queryValue]);

  const handleCategorySelect = (category: Category) => {
    onCategorySelect(category);
    setIsOpen(false);
  };

  const handleInputChange = (text: string) => {
    onQueryChange(text);
    setIsOpen(true);
  };

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId);

  return (
    <View style={styles.container}>
      {label && (
        <ThemedText style={[styles.label, { color: colors.text }]}>
          {label}
        </ThemedText>
      )}

      <Pressable
        onPress={() => setIsOpen(!isOpen)}
        style={[
          styles.inputContainer,
          {
            borderColor: errorText ? colors.error : colors.tertiary,
            backgroundColor: colors.background,
            borderWidth: 1,
          },
        ]}
      >
        <TextInput
          style={[styles.input, { color: colors.text }]}
          value={queryValue}
          onChangeText={handleInputChange}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          placeholderTextColor={colors.tertiary}
          editable={true}
        />

        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={18}
          color={colors.tertiary}
          style={styles.icon}
        />
      </Pressable>

      {errorText && (
        <ThemedText style={[styles.errorText, { color: colors.error }]}>
          {errorText}
        </ThemedText>
      )}

      {isOpen && (
        <View
          style={[
            styles.dropdown,
            {
              borderColor: colors.tertiary,
              backgroundColor: colors.surfaceBorder,
            },
          ]}
        >
          {filteredCategories.length > 0 ? (
            <FlatList
              data={filteredCategories}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              renderItem={({ item, index }) => (
                <Pressable
                  onPress={() => handleCategorySelect(item)}
                  style={({ pressed }) => [
                    styles.option,
                    {
                      backgroundColor: pressed ? colors.secondary : "transparent",
                      borderTopWidth: index === 0 ? 0 : 1,
                      borderTopColor: colors.tertiary,
                    },
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.optionText,
                      {
                        color:
                          selectedCategoryId === item.id
                            ? colors.primary
                            : colors.text,
                        fontWeight:
                          selectedCategoryId === item.id ? "600" : "400",
                      },
                    ]}
                  >
                    {item.name}
                  </ThemedText>

                  {selectedCategoryId === item.id && (
                    <Ionicons
                      name="checkmark"
                      size={18}
                      color={colors.primary}
                    />
                  )}
                </Pressable>
              )}
            />
          ) : queryValue.trim().length > 0 ? (
            <View style={styles.noResultsContainer}>
              <ThemedText
                style={[styles.noResultsText, { color: colors.tertiary }]}
              >
                Create category: "{queryValue}"
              </ThemedText>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 44,
  },

  input: {
    flex: 1,
    fontSize: 15,
    padding: 0,
  },

  icon: {
    marginLeft: 8,
  },

  errorText: {
    fontSize: 12,
    marginTop: 6,
  },

  dropdown: {
    borderWidth: 1,
    borderRadius: 10,
    marginTop: 4,
    maxHeight: 280,
    overflow: "hidden",
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 42,
  },

  optionText: {
    fontSize: 15,
    flex: 1,
  },

  noResultsContainer: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },

  noResultsText: {
    fontSize: 13,
    fontStyle: "italic",
  },
});


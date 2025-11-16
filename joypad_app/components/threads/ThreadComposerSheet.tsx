import BottomSheet from "@/components/ui/BottomSheet";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { Validators } from "@/constants/Validators";
import useColors from "@/hooks/useColors";
import { Category } from "@/models/category";
import { useForm } from "@tanstack/react-form";
import { ReactNode, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

export interface ThreadComposerPayload {
  title: string;
  content: string;
  category: number | string;
}

interface ThreadComposerSheetProps {
  visible: boolean;
  onClose: () => void;
  categories: Category[];
  defaultCategoryId?: number;
  onSubmit: (payload: ThreadComposerPayload) => Promise<void>;
  isSubmitting?: boolean;
}

export default function ThreadComposerSheet({
  visible,
  onClose,
  categories,
  defaultCategoryId,
  onSubmit,
  isSubmitting,
}: ThreadComposerSheetProps) {
  const colors = useColors();
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [categoryQueryValue, setCategoryQueryValue] = useState("");

  const form = useForm({
    defaultValues: {
      title: "",
      content: "",
      categoryQuery: "",
    },
    onSubmit: async ({ value, formApi }) => {
      const trimmedTitle = value.title.trim();
      const trimmedContent = value.content.trim();
      const trimmedQuery = value.categoryQuery.trim();

      let categoryValue: number | string | null = null;

      if (selectedCategoryId) {
        categoryValue = selectedCategoryId;
      } else if (trimmedQuery.length > 0) {
        categoryValue = trimmedQuery;
      }

      if (!categoryValue) {
        setCategoryError("Select or enter a category");
        return;
      }

      await onSubmit({
        title: trimmedTitle,
        content: trimmedContent,
        category: categoryValue,
      });

      formApi.reset();
      setCategoryQueryValue("");
      setSelectedCategoryId(null);
      setCategoryError(null);
    },
  });

  useEffect(() => {
    if (!visible) {
      return;
    }

    const categoryToPrefill = categories.find((category) => {
      return category.id === defaultCategoryId;
    });

    if (categoryToPrefill) {
      form.setFieldValue("categoryQuery", categoryToPrefill.name);
      setCategoryQueryValue(categoryToPrefill.name);
      setSelectedCategoryId(categoryToPrefill.id);
    } else {
      form.setFieldValue("categoryQuery", "");
      setCategoryQueryValue("");
      setSelectedCategoryId(null);
    }

    form.setFieldValue("title", "");
    form.setFieldValue("content", "");
    setCategoryError(null);
  }, [visible, categories, defaultCategoryId, form]);

  const filteredCategories = useMemo(() => {
    if (!categoryQueryValue) {
      return categories.slice(0, 10);
    }

    const lowerQuery = categoryQueryValue.toLowerCase();

    return categories
      .filter((category) => {
        return category.name.toLowerCase().includes(lowerQuery);
      })
      .slice(0, 10);
  }, [categories, categoryQueryValue]);

  const handleCategorySelect = (category: Category) => {
    form.setFieldValue("categoryQuery", category.name);
    setCategoryQueryValue(category.name);
    setSelectedCategoryId(category.id);
    setCategoryError(null);
  };

  const handleCategoryInputChange = (text: string) => {
    form.setFieldValue("categoryQuery", text);
    setCategoryQueryValue(text);
    setSelectedCategoryId(null);
    if (text.trim().length > 0) {
      setCategoryError(null);
    }
  };

  let categoryHelper: ReactNode = null;

  if (filteredCategories.length > 0) {
    categoryHelper = (
      <FlatList
        data={filteredCategories}
        keyExtractor={(category) => category.id.toString()}
        keyboardShouldPersistTaps="handled"
        style={[
          styles.suggestionsList,
          {
            borderColor: colors.tertiary,
            backgroundColor: colors.background,
          },
        ]}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => handleCategorySelect(item)}
            style={({ pressed }) => [
              styles.suggestionRow,
              {
                backgroundColor: pressed ? colors.secondary : colors.background,
                borderColor:
                  selectedCategoryId === item.id
                    ? colors.primary
                    : colors.tertiary,
              },
            ]}
          >
            <Text style={[styles.suggestionText, { color: colors.text }]}>
              {item.name}
            </Text>
          </Pressable>
        )}
      />
    );
  } else if (categoryQueryValue.length > 0) {
    categoryHelper = (
      <Text style={[styles.noResultsText, { color: colors.tertiary }]}>
        {`Category will be created: ${categoryQueryValue}`}
      </Text>
    );
  }

  return (
    <BottomSheet visible={visible} onClose={onClose} maxHeightPercent={0.85}>
      <View style={styles.sheetHeader}>
        <Text style={[styles.sheetTitle, { color: colors.text }]}>
          Start a new thread
        </Text>
        <Text style={[styles.sheetSubtitle, { color: colors.tertiary }]}>
          Keep it constructive and aligned with the community guidelines.
        </Text>
      </View>

      <form.Field name="title" validators={Validators.required("Title")}>
        {(field) => (
          <TextField
            value={field.state.value}
            onChangeText={(text) => field.handleChange(text)}
            placeholder="Thread title"
            label="Title"
            containerStyle={styles.fieldSpacing}
            errorText={field.state.meta.errors[0]}
            maxLength={80}
            returnKeyType="next"
          />
        )}
      </form.Field>

      <form.Field name="categoryQuery">
        {(field) => (
          <View style={styles.fieldSpacing}>
            <TextField
              value={field.state.value}
              onChangeText={handleCategoryInputChange}
              placeholder="Search or create category"
              label="Category"
              errorText={categoryError || field.state.meta.errors[0]}
              autoCapitalize="words"
              returnKeyType="done"
            />

            {categoryHelper}
          </View>
        )}
      </form.Field>

      <form.Field name="content" validators={Validators.required("Content")}>
        {(field) => (
          <TextField
            value={field.state.value}
            onChangeText={(text) => field.handleChange(text)}
            placeholder="Share details, context, and questions"
            label="Description"
            errorText={field.state.meta.errors[0]}
            containerStyle={styles.fieldSpacing}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />
        )}
      </form.Field>

      <form.Subscribe selector={(state) => state.canSubmit}>
        {(canSubmit) => (
          <Button
            title="Publish thread"
            onPress={() => form.handleSubmit().catch(() => {})}
            disabled={!canSubmit || isSubmitting}
            loading={isSubmitting}
            style={styles.submitButton}
          />
        )}
      </form.Subscribe>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetHeader: {
    gap: 6,
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  sheetSubtitle: {
    fontSize: 14,
  },
  fieldSpacing: {
    marginBottom: 16,
  },
  suggestionsList: {
    maxHeight: 160,
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 12,
  },
  suggestionRow: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  suggestionText: {
    fontSize: 15,
    fontWeight: "500",
  },
  noResultsText: {
    marginTop: 8,
    fontSize: 13,
    fontStyle: "italic",
  },
  submitButton: {
    marginTop: 12,
  },
});


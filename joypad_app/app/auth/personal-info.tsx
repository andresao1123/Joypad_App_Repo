import Button from "@/components/ui/Button";
import Divider from "@/components/ui/Divider";
import TextField from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toast";
import { Validators } from "@/constants/Validators";
import { UserContext } from "@/contexts/userContext";
import useAuth from "@/hooks/api/useAuth";
import { authenticatedFetch } from "@/hooks/joypad_api/client/auth";
import useColors from "@/hooks/useColors";
import useRegistration from "@/hooks/useRegistration";
import { Ionicons } from "@expo/vector-icons";
import { useForm } from "@tanstack/react-form";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useContext, useMemo, useState } from "react";
import {
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import CountryPicker, {
  Country,
  CountryCode,
} from "react-native-country-picker-modal";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const PersonalInfoScreen = () => {
  const colors = useColors();
  const router = useRouter();
  const { show } = useToast();
  const insets = useSafeAreaInsets();
  const { register } = useAuth();
  const { setPersonalInfo, combine, clear } = useRegistration();

  const { user, setUser } = useContext(UserContext);

  const [isDatePickerVisible, setDatePickerVisible] = useState(false);
  const [imagePicking, setImagePicking] = useState(false);
  const [countryCode, setCountryCode] = useState<CountryCode>("CA");
  const [callingCode, setCallingCode] = useState("1");
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  const form = useForm({
    defaultValues: {
      user_id: "",
      birthdate: "",
      phone: "",
      profilePhotoUri: "",
    },
    onSubmit: async ({ value }) => {
      try {
        const fullPhoneNumber = `+${callingCode}${value.phone.replace(
          /\D/g,
          ""
        )}`;

        const formData = new FormData();

        formData.append("user_id", user!.id);
        formData.append("phone", value.phone!);
        formData.append("birthday", value.birthdate!);

        if (value.profilePhotoUri) {
          const localUri = value.profilePhotoUri;
          const filename = localUri!.split("/").pop()!;
          const match = /\.(\w+)$/.exec(filename);
          const type = match ? `image/${match[1]}` : `image`;

          formData.append("profile_picture", {
            uri: localUri,
            name: filename,
            type,
          } as unknown as Blob);
        }

        const response = await authenticatedFetch("/user/complete-profile", {
          method: "PUT",
          body: formData,
        });

        if (!response.success) {
          return;
        }

        setUser(response.user);

        Keyboard.dismiss();
        clear();
        router.replace("/(tabs)");
        return;
      } catch (error: any) {
        show(
          error?.message || "Unable to register. Please try again.",
          "error"
        );
      }
    },
  });

  const formattedDate = useMemo(() => {
    const raw = form.state.values.birthdate;

    if (!raw) return "";

    const [year, month, day] = raw.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    const monthName = date.toLocaleDateString("en-US", { month: "long" });

    return `${monthName} ${day}, ${year}`;
  }, [form.state.values.birthdate]);

  const onSelectCountry = (country: Country) => {
    setCountryCode(country.cca2);
    setCallingCode(country.callingCode[0]);
  };

  const formatPhoneNumber = (phoneNumberInput: string) => {
    const digitsOnly = phoneNumberInput.replace(/\D/g, "");

    if (digitsOnly.length === 0) {
      return "";
    }

    if (callingCode !== "1" || digitsOnly.length <= 3) {
      return digitsOnly;
    }

    if (digitsOnly.length <= 6) {
      return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3)}`;
    }

    return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(
      3,
      6
    )}-${digitsOnly.slice(6, 10)}`;
  };

  const openImagePicker = async () => {
    try {
      setImagePicking(true);
      const mediaPermission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!mediaPermission.granted) {
        show("Permission required to select a photo.", "error");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        form.setFieldValue("profilePhotoUri", result.assets[0].uri);
      }
    } catch (e: any) {
      show(e?.message || "Image picker error", "error");
    } finally {
      setImagePicking(false);
    }
  };

  return (
    <KeyboardAwareScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      enableOnAndroid
      enableAutomaticScroll
      extraScrollHeight={insets.bottom + 180}
      bounces={false}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.logoContainer}>
        <Image
          source={require("@/assets/images/clap.png")}
          style={[styles.logo, { backgroundColor: colors.tertiary }]}
        />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>
        Complete your profile
      </Text>
      <Text style={[styles.muted, { color: colors.tertiary }]}>
        We just need a bit more info.
      </Text>

      <Divider icon="information-circle" style={{ marginTop: 40 }} />

      <View style={styles.centerWrap}>
        <Animated.View
          entering={FadeIn.duration(250)}
          exiting={FadeOut.duration(150)}
          style={styles.formCard}
        >
          <form.Field
            name="birthdate"
            validators={Validators.required("Birthdate")}
          >
            {(field) => (
              <TextField
                value={formattedDate}
                onChangeText={(text) => field.handleChange(text)}
                placeholder="Birthdate"
                containerStyle={styles.control}
                editable={false}
                onPressIn={() => setDatePickerVisible(true)}
                renderEndAccessory={() => (
                  <TouchableOpacity
                    onPress={() => setDatePickerVisible(true)}
                    style={styles.iconButton}
                    accessibilityRole="button"
                    accessibilityLabel="Pick birthdate"
                  >
                    <Ionicons
                      name="calendar"
                      size={20}
                      color={colors.tertiary}
                    />
                  </TouchableOpacity>
                )}
                errorText={field.state.meta.errors[0]}
                onInvalid={() => field.setMeta((m) => ({ ...m }))}
              />
            )}
          </form.Field>

          <form.Field
            name="phone"
            validators={Validators.combine(Validators.phone)}
          >
            {(field) => (
              <View style={styles.phoneContainer}>
                <View
                  style={[
                    styles.phoneInputWrapper,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.tertiary,
                    },
                  ]}
                >
                  <TouchableOpacity
                    onPress={() => setShowCountryPicker(true)}
                    style={styles.countryButton}
                  >
                    <CountryPicker
                      countryCode={countryCode}
                      withFilter
                      withFlag
                      withCallingCode
                      withEmoji
                      onSelect={onSelectCountry}
                      visible={showCountryPicker}
                      onClose={() => setShowCountryPicker(false)}
                      containerButtonStyle={styles.countryPickerButton}
                      theme={{
                        backgroundColor: colors.background,
                        onBackgroundTextColor: colors.text,
                        fontSize: 16,
                        filterPlaceholderTextColor: colors.tertiary,
                        activeOpacity: 0.7,
                        itemHeight: 56,
                      }}
                      modalProps={{
                        animationType: "slide",
                      }}
                      renderFlagButton={() => (
                        <CountryPicker
                          countryCode={countryCode}
                          withEmoji
                          withFlag
                          containerButtonStyle={styles.countryPickerButton}
                        />
                      )}
                    />
                    <Text style={[styles.callingCode, { color: colors.text }]}>
                      +{callingCode}
                    </Text>
                    <Ionicons
                      name="chevron-down"
                      size={16}
                      color={colors.tertiary}
                    />
                  </TouchableOpacity>

                  <TextInput
                    value={formatPhoneNumber(field.state.value)}
                    onChangeText={(text) => {
                      const cleaned = text.replace(/\D/g, "");
                      field.handleChange(cleaned);
                    }}
                    placeholder="Phone number (optional)"
                    placeholderTextColor={colors.tertiary}
                    keyboardType="phone-pad"
                    style={[styles.phoneTextInput, { color: colors.text }]}
                    maxLength={callingCode === "1" ? 14 : 20}
                  />
                </View>
                {field.state.meta.errors[0] && (
                  <Text style={[styles.phoneError, { color: colors.error }]}>
                    {field.state.meta.errors[0]}
                  </Text>
                )}
              </View>
            )}
          </form.Field>

          <View style={styles.imagePickerSection}>
            <Text style={[styles.sectionLabel, { color: colors.text }]}>
              Profile Photo (Optional)
            </Text>
            <TouchableOpacity
              onPress={openImagePicker}
              style={[
                styles.imagePickerButton,
                {
                  borderColor: colors.tertiary,
                  backgroundColor: colors.background,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Upload profile photo"
            >
              {form.state.values.profilePhotoUri ? (
                <Image
                  source={{ uri: form.state.values.profilePhotoUri }}
                  style={styles.selectedImage}
                />
              ) : (
                <View style={styles.imagePickerContent}>
                  <Ionicons name="camera" size={48} color={colors.tertiary} />
                  <Text
                    style={[styles.imagePickerText, { color: colors.tertiary }]}
                  >
                    Tap to upload photo
                  </Text>
                  <Text
                    style={[
                      styles.imagePickerSubtext,
                      { color: colors.tertiary },
                    ]}
                  >
                    Recommended: Square image (1:1 ratio)
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
            {([canSubmit, submitting]) => (
              <Button
                title={submitting ? "Finishing..." : "Finish setup"}
                onPress={() => form.handleSubmit().catch(() => {})}
                disabled={!canSubmit}
                loading={submitting || imagePicking}
                size="lg"
                style={styles.submit}
                accessibilityLabel="Finish setup"
              />
            )}
          </form.Subscribe>
        </Animated.View>
      </View>

      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode="date"
        display="spinner"
        maximumDate={new Date()}
        onConfirm={(date) => {
          const yyyy = date.getFullYear();
          const mm = String(date.getMonth() + 1).padStart(2, "0");
          const dd = String(date.getDate()).padStart(2, "0");
          form.setFieldValue("birthdate", `${yyyy}-${mm}-${dd}`);
          setDatePickerVisible(false);
        }}
        onCancel={() => setDatePickerVisible(false)}
        isDarkModeEnabled={true}
        textColor={colors.text}
        accentColor={colors.primary}
        buttonTextColorIOS={colors.primary}
        pickerContainerStyleIOS={styles.datePickerContainer}
        pickerComponentStyleIOS={styles.datePickerComponent}
        pickerStyleIOS={styles.datePicker}
        customCancelButtonIOS={({ onPress }) => (
          <TouchableOpacity onPress={onPress} style={styles.datePickerButton}>
            <Text
              style={[styles.datePickerButtonText, { color: colors.tertiary }]}
            >
              Cancel
            </Text>
          </TouchableOpacity>
        )}
        customConfirmButtonIOS={({ onPress }) => (
          <TouchableOpacity onPress={onPress} style={styles.datePickerButton}>
            <Text
              style={[styles.datePickerButtonText, { color: colors.primary }]}
            >
              Confirm
            </Text>
          </TouchableOpacity>
        )}
      />
    </KeyboardAwareScrollView>
  );
};

export default PersonalInfoScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 100,
    paddingBottom: 40,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 16,
  },
  centerWrap: {
    flex: 1,
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 16,
    textAlign: "center",
  },
  formCard: {
    width: "100%",
    borderRadius: 16,
    padding: 20,
    gap: 4,
  },
  control: {
    marginTop: 6,
  },
  muted: {
    fontSize: 14,
    textAlign: "center",
  },
  submit: {
    marginTop: 32,
  },
  iconButton: {
    marginLeft: 8,
    padding: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  phoneContainer: {
    marginTop: 6,
    gap: 8,
  },
  phoneInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    height: 56,
    paddingHorizontal: 12,
    gap: 12,
  },
  countryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  countryPickerButton: {
    marginRight: 0,
  },
  callingCode: {
    fontSize: 16,
    fontWeight: "600",
  },
  phoneTextInput: {
    flex: 1,
    fontSize: 16,
    height: 56,
  },
  phoneError: {
    fontSize: 14,
    marginTop: 4,
  },
  imagePickerSection: {
    marginTop: 24,
    gap: 12,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
  imagePickerButton: {
    width: "100%",
    height: 160,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  imagePickerContent: {
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 20,
  },
  imagePickerText: {
    fontSize: 16,
    fontWeight: "600",
  },
  imagePickerSubtext: {
    fontSize: 14,
  },
  selectedImage: {
    width: "100%",
    height: "100%",
  },
  datePickerButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  datePickerButtonText: {
    fontSize: 18,
    fontWeight: "600",
  },
  datePickerContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  datePickerComponent: {
    alignSelf: "center",
    width: "100%",
  },
  datePicker: {
    alignSelf: "center",
  },
});

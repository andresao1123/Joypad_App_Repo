import { useProfile } from "@/hooks/api/useProfile";
import useColors from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { hideMessage, showMessage } from "react-native-flash-message";


const AVATAR_SIZE = 96;

export default function UpdateProfileScreen() {

  const colors = useColors();
  const styles = styleCSS(colors);
  
  const { user, loading, saving, imageUrl, save, refresh} = useProfile();
  const [ success, setSuccess ] = useState(false);
  
  const [username, setUsername] = useState("");
  const [birthday, setBirthday] = useState(""); // yyyy-mm-dd
  const [phone, setPhone] = useState("");
  const [pickedImage, setPickedImage] = useState<null | { uri: string; name?: string; type?: string }>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [pickedDate, setPickedDate] = useState<Date>(() => {
    const _pickedDate = (birthday || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return _pickedDate ? new Date(Date.UTC(+_pickedDate[1], +_pickedDate[2]-1, +_pickedDate[3])) : new Date(Date.UTC(2000, 0, 1));
  })

  const onDatePicker = () => {
    // sync picker Date at current day
    const m = (birthday || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    setPickedDate(m ? new Date(Date.UTC(+m[1], +m[2]-1, +m[3])) : new Date(Date.UTC(2000,0,1)));
    setShowPicker(true);
  };

  const onChangeDate = (_: any, selected?: Date) => {
    if (Platform.OS === "android") setShowPicker(false); // Android: auto close
    if (!selected) return;
    // format to display
    const y = selected.getUTCFullYear();
    const m = String(selected.getUTCMonth() + 1).padStart(2, "0");
    const d = String(selected.getUTCDate()).padStart(2, "0");
    setBirthday(`${y}-${m}-${d}`);
    setPickedDate(selected);
  };

  const userId = useMemo(() => {
    const id = (user as any)?.id ?? (user as any)?._id ?? (user as any)?.user_id;
    return id ? String(id) : "";
  }, [user]);

  useEffect(() => {
    const _profile = user?.profile;
    setUsername(_profile?.username ?? "");

    setBirthday(formatBod(_profile?.birthday));
    console.log("bod: ", _profile?.birthday);
    setPhone(_profile?.phone ?? "");
    
  }, [user?.profile?.username, 
      user?.profile?.birthday, 
      user?.profile?.phone,
      user?.profile
    ]);

  const onPickImg = useCallback(async () => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission required", "Please allow access to your photos.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.92,
        allowsEditing: true,
        aspect: [1, 1],
      });
      if (!result.canceled && result.assets?.length) {
        const asset = result.assets[0];
        setPickedImage({
          uri: asset.uri,
          name: asset.fileName ?? "avatar.jpg",
          type: asset.mimeType ?? "image/jpeg",
        });
      }
  }, []);

  //remove img pick from device
  const onRemoveImg = useCallback(() => {
    setPickedImage(null);
  }, []);

  const onSave = useCallback(async () => {
    if (saving || success) return;        
    if (!userId) {
      Alert.alert("Error", "User ID is missing.");
      return;
    }
    // Validate input
    if (!username.trim()) {
      Alert.alert("Validation", "Username is required.");
      return;
    }
    // Birthday YYYY-MM-DD
    if (birthday && !/^\d{4}-\d{2}-\d{2}$/.test(birthday)) {
      Alert.alert("Validation", "Birthday should be YYYY-MM-DD.");
      return;
    }

    try {
      //set the success state to false
      setSuccess(false);
      await save({
        user_id: userId,
        username: username.trim(),
        birthday: birthday || null,
        phone: phone || null,
        profile_picture: pickedImage ?? undefined,
      } as any);

      refresh();
      setSuccess(true);
      showMessage({
        message: "Profile updated",
        description: "Your changes were saved.",
        autoHide: false,
        type: "default",            
        backgroundColor: colors.background, 
        color: "#fff",
        titleStyle: {               //title style
          fontSize: 17,
          fontWeight: "600",
        },
        textStyle: {                // content style
          fontSize: 14,
          color: colors.label,
          marginTop: 2,
        },
        style: {                    // bubblt
          width: 300,
          borderRadius: 14,
          paddingVertical: 14,
          paddingHorizontal: 14,
          shadowColor: colors.background,
          shadowOpacity: 0.25,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
          elevation: 12,
        },
        icon: "none", 
        renderCustomContent: () => (
          <Text
            onPress={() => { hideMessage(); router.back(); }}
            style={{
              marginTop: 10,
              color: colors.text,
              fontWeight: "600",
              fontSize: 16,
              alignSelf: "flex-start",
          }}
    >
      OK
    </Text>
        ),
      });
    } catch (e: any) {
      Alert.alert("Update failed", e?.message ?? "Unknown error");
      setSuccess(true);
    }
  }, [userId, username, birthday, phone, pickedImage, save, refresh, colors.success, colors.text]);

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={{ color: colors.text }}>No user found</Text>
      </View>
    );
  }
  
return (
    <ScrollView 
      style={{ flex: 1, backgroundColor: colors.background }} 
      contentContainerStyle={[styles.container, {paddingBottom: 90}]}
      keyboardShouldPersistTaps="handled">
      <View style={styles.headerRow}>
        <Text style={styles.title}>Update Profile</Text>
      </View>

      <View style={styles.avatarBlock}>
        <View style={styles.avatarCircle}>
          {pickedImage ? (
            <Image source={{ uri: pickedImage.uri }} style={{ width: "100%", height: "100%" }} />
          ) : imageUrl ? (
            <Image source={{ uri: imageUrl }} style={{ width: "100%", height: "100%" }} />
          ) : (
            <Text style={styles.avatarText}>Avatar</Text>
          )}
        </View>

        <View style={styles.rowGap8}>
          <Pressable 
            style={styles.btnOption}
            onPress={onPickImg}>
            <Text style={styles.btnText}>Choose Image</Text>
          </Pressable>

          <Pressable
            style={styles.btnOption}
            onPress={onRemoveImg}>
            <Text style={styles.btnDangerText}>Remove</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Username</Text>
        <TextInput
            style={styles.input}
            placeholder="Enter username…"
            placeholderTextColor={colors.textMuted}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Phone</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter phone…"
          placeholderTextColor={colors.textMuted}
          value={phone}
          onChangeText={setPhone}
          inputMode="tel"
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Birthday</Text>
        <Pressable style={styles.inputCalendar} onPress={onDatePicker}>
          <Text style={styles.valueText}>{birthday || "YYYY-MM-DD"}</Text>
          <Feather name="calendar" size={18} color={colors.iconSubtle} />
        </Pressable>
        {showPicker && (
          <View style={{alignItems: "center"}}>
            <DateTimePicker
              value={pickedDate}
              mode="date"
              display={Platform.OS === "ios" ? "inline" : "default"}
              onChange={onChangeDate}
              // validate date picker 
              maximumDate={new Date()} // no future
            />
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.row}>
        <Pressable
          onPress={onSave}
          disabled={saving}
          style={({ pressed }) => [
            styles.btnPrimary,
            saving && styles.btnDisabled,
            pressed && styles.btnPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Save profile"
          accessibilityState={{ disabled: success }}
          hitSlop={8}
        >
          {saving ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : loading ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text style={styles.btnPrimaryText}>Save</Text>
          )}
        </Pressable>
      </View>
    
    </ScrollView>
  );
}

function formatBod(input?: string | Date | null): string{
  if (!input) return "";
  if (typeof input === "string") {
    const m = input.match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[1]}-${m[2]}-${m[3]}` : "";
  }
  const d = input as Date;
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const styleCSS = (colors: ReturnType<typeof useColors>) =>  StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  container: {
    flexGrow: 1,
    padding: 16,
    gap: 16,
    backgroundColor: colors.background,
  },

  headerRow: { flexDirection: "column", alignItems: "center" },
  title: { color: colors.text, fontSize: 20, fontWeight: "700" },

  avatarBlock: { alignItems: "center", gap: 12 },
  avatarCircle: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.avaBorderColor,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  avatarText: { color: colors.avaText },

  field: { gap: 8 },
  label: { color: colors.iconSubtle },

  input:{
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderColor: colors.surfaceBorder,
    borderWidth: 1,
    color: colors.text,
  },
  placeholder: { color: colors.textMuted },
  valueText: { color: colors.textSecondary },
  iconText: { color: colors.iconSubtle },

  row: { flexDirection: "row", gap: 12 },
  rowGap8: { flexDirection: "row", gap: 8 },

  btnPrimary: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: "center",
  },
  btnPrimaryText: { color: colors.onPrimary, fontWeight: "700" },

  btnOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: { color: colors.textSecondary },

  btnDanger: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: colors.dangerBg,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    alignItems: "center",
    justifyContent: "center",
  },

  btnDangerText: { color: colors.dangerText },

  inputCalendar: {
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderColor: colors.surfaceBorder,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  //effect
  btnPressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  btnDisabled: { opacity: 0.5 },
});


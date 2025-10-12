import useColors from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";

type Sex = "Male" | "Female" | "Other" | "";

const AVATAR_SIZE = 96;
const fmtDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;


export default function UpdateProfileScreen() {

  const colors = useColors();
  const styles = styleCSS(colors);
  
  //const { user, loading, saving, save} = useProfile();
  
  // const [ username, setUsername ] = useState(user?.profile?.username ?? "");
  
  // const initDate = useMemo(() => {
  //   const birthDayPrevious = user?.profile?.birthday;
  //   if(!birthDayPrevious) return new Date(2000, 0 , 1);
  //   const p = String(birthDayPrevious).split("-").map(Number);
  //   return p.length === 3 ? new Date(p[0], (p[1] || 1) - 1, p[2] || 1) : new Date(2000, 0, 1); 
  // }, [user?.profile?.birthday]);

  // const [birthday, setBirthday] = useState<Date>(initDate);
  // const [sex, setSex] = useState<Sex>((user?.profile?.sex as Sex) || "");
  // const [imageUri, setImageUri] = useState<string | null>(null);
  // const [showDatePicker, setShowDatePicker] = useState(false);
  // const [errors, setErrors] = useState<{ username?: string; birthday?: string; sex?: string }>({});

  // const validate = () => {
  //   const next: typeof errors = {};
  //   if (!username.trim() || username.trim().length < 3) next.username = "Username must be at least 3 characters.";
  //   if (birthday.getTime() > Date.now()) next.birthday = "Birthday cannot be in the future.";
  //   if (!sex) next.sex = "Please select your sex.";
  //   setErrors(next);
  //   return Object.keys(next).length === 0;
  // };

  // const onPickImg = async () => {
  //   const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  //   if(status !== "granted"){ Alert.alert("Permission required", "Please allow photo access"); return;}
  //   const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.9, allowsEditing: true, aspect: [1, 1] });
  //   if (!result.canceled && result.assets?.length) setImageUri(result.assets[0].uri);
  // };

  // const onChangedate = (_: any, selected?: Date) => {
  //   if(Platform.OS === "android") setShowDatePicker(false);
  //   if(selected) setBirthday(selected);
  // };

  // const onSave = async () => {
  //   if(!validate()) return;
  //   const payload: UpdateProfile = {
  //     username: username.trim(),
  //     //birthday: fmtDate(birthday),
      
  //   }
  // };

  // if (loading) {
  //   return (
  //     <View style={styles.center}>
  //       <ActivityIndicator />
  //     </View>
  //   );
  // }

  // if(errors){
  //   return (
  //     <View style={styles.center}>
  //       <Text>There is an error occur</Text>
  //     </View>
  //   );
  // }

  // if (!user) {
  //   return (
  //     <View style={styles.center}>
  //       <Text>No user found</Text>
  //     </View>
  //   );
  // }

return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.title}>Update Profile</Text>
      </View>

      {/* Avatar + Image (placeholder only) */}
      <View style={styles.avatarBlock}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>Avatar</Text>
        </View>
        <View style={styles.rowGap8}>
          <View style={styles.btnOption}><Text style={styles.btnText}>Choose Image</Text></View>
          <View style={styles.btnDanger}><Text style={styles.btnDangerText}>Remove</Text></View>
        </View>
      </View>

      {/* Username */}
      <View style={styles.field}>
        <Text style={styles.label}>Username</Text>
        <View style={styles.inputFake}>
          <Text style={styles.placeholder}>Enter username…</Text>
        </View>
      </View>

      {/* Birthday */}
      <View style={styles.field}>
        <Text style={styles.label}>Birthday</Text>
        <View style={styles.inputFakeRow}>
          <Text style={styles.valueText}>YYYY-MM-DD</Text>
          <Feather name="calendar" size={18} color={colors.iconSubtle} />
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Sex</Text>
        <View style={styles.inputFakeRow}>
          <Text style={styles.valueText}>Select…</Text>
          <Text style={styles.iconText}>▾</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.row}>
        <View style={styles.btnPrimary}><Text style={styles.btnPrimaryText}>Save</Text></View>
        <View style={styles.btnOption}><Text style={styles.btnText}>Cancel</Text></View>
      </View>

      <View style={{ height: 12 }} />
    </ScrollView>
  );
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
  // Dùng màu label theo hệ thống (nếu muốn giữ đúng #9CA3AF, map nó ở Color.ts)
  label: { color: colors.iconSubtle },

  inputFake: {
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderColor: colors.surfaceBorder,
    borderWidth: 1,
    justifyContent: "center",
  },
  inputFakeRow: {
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
});


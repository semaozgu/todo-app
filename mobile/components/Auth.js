import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../lib/supabase";

export default function Auth() {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null); // { text, type }

  const isLogin = mode === "login";

  function show(text, type = "error") {
    setMsg({ text, type });
  }

  async function handleLogin() {
    setLoading(true);
    setMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      if (/confirm/i.test(error.message)) {
        show("E-postan henüz doğrulanmamış. E-postandaki bağlantıya tıkla, sonra giriş yap.");
      } else {
        show(error.message);
      }
    }
    // başarılıysa App içindeki onAuthStateChange ekranı değiştirir
  }

  async function handleSignup() {
    setLoading(true);
    setMsg(null);
    const { data, error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) return show(error.message);

    if (data.user && data.user.identities && data.user.identities.length === 0) {
      return show("Bu e-posta zaten kayıtlı. Lütfen giriş yap.");
    }
    if (!data.session) {
      // E-posta onayı gerekiyor
      show(
        "Doğrulama e-postası gönderildi. E-postandaki bağlantıya tıklayıp hesabını onayla, sonra giriş yap.",
        "success"
      );
      setMode("login");
    }
  }

  function submit() {
    if (!email.trim() || !password) return show("E-posta ve şifre gerekli.");
    isLogin ? handleLogin() : handleSignup();
  }

  return (
    <KeyboardAvoidingView
      style={styles.wrap}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.card}>
        <Text style={styles.title}>🔐 Hesabım</Text>

        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, isLogin && styles.tabActive]}
            onPress={() => {
              setMode("login");
              setMsg(null);
            }}
          >
            <Text style={[styles.tabText, isLogin && styles.tabTextActive]}>Giriş</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, !isLogin && styles.tabActive]}
            onPress={() => {
              setMode("signup");
              setMsg(null);
            }}
          >
            <Text style={[styles.tabText, !isLogin && styles.tabTextActive]}>Kayıt Ol</Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.input}
          placeholder="E-posta"
          placeholderTextColor="#999"
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Şifre (en az 6 karakter)"
          placeholderTextColor="#999"
          autoCapitalize="none"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={submit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{isLogin ? "Giriş yap" : "Kayıt ol"}</Text>
          )}
        </TouchableOpacity>

        {msg && (
          <Text style={[styles.msg, msg.type === "success" ? styles.msgOk : styles.msgErr]}>
            {msg.text}
          </Text>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: "center", padding: 20 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 24 },
  title: { fontSize: 24, fontWeight: "700", textAlign: "center", marginBottom: 20, color: "#333" },
  tabs: { flexDirection: "row", gap: 6, marginBottom: 18 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: "#f0f0f0", alignItems: "center" },
  tabActive: { backgroundColor: "#764ba2" },
  tabText: { color: "#555", fontSize: 15 },
  tabTextActive: { color: "#fff", fontWeight: "600" },
  input: {
    borderWidth: 2,
    borderColor: "#e2e2e2",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 12,
    color: "#333",
  },
  button: {
    backgroundColor: "#764ba2",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 4,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  msg: { marginTop: 14, textAlign: "center", fontSize: 14, lineHeight: 20 },
  msgErr: { color: "#d44" },
  msgOk: { color: "#2a9d5c" },
});

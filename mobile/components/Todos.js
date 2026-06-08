import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../lib/supabase";

export default function Todos({ session }) {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all"); // all | active | done
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from("todos")
      .select("*")
      .order("inserted_at", { ascending: true });
    setLoading(false);
    if (error) return Alert.alert("Hata", "Görevler yüklenemedi.\n" + error.message);
    setTodos(data);
  }

  async function add() {
    const value = text.trim();
    if (!value) return;
    setText("");
    const { data, error } = await supabase
      .from("todos")
      .insert({ text: value })
      .select()
      .single();
    if (error) return Alert.alert("Hata", "Görev eklenemedi.\n" + error.message);
    setTodos((prev) => [...prev, data]);
  }

  async function toggle(todo) {
    const { data, error } = await supabase
      .from("todos")
      .update({ done: !todo.done })
      .eq("id", todo.id)
      .select()
      .single();
    if (error) return Alert.alert("Hata", "Görev güncellenemedi.\n" + error.message);
    setTodos((prev) => prev.map((t) => (t.id === data.id ? data : t)));
  }

  async function remove(id) {
    const { error } = await supabase.from("todos").delete().eq("id", id);
    if (error) return Alert.alert("Hata", "Görev silinemedi.\n" + error.message);
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  const filtered = todos.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });
  const remaining = todos.filter((t) => !t.done).length;

  return (
    <View style={styles.wrap}>
      <View style={styles.topbar}>
        <Text style={styles.email} numberOfLines={1}>
          {session.user.email}
        </Text>
        <TouchableOpacity onPress={() => supabase.auth.signOut()}>
          <Text style={styles.logout}>Çıkış</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>📝 Yapılacaklar</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Yeni bir görev ekle…"
          placeholderTextColor="#999"
          value={text}
          onChangeText={setText}
          onSubmitEditing={add}
          returnKeyType="done"
        />
        <TouchableOpacity style={styles.addBtn} onPress={add}>
          <Text style={styles.addBtnText}>Ekle</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filters}>
        {[
          ["all", "Tümü"],
          ["active", "Aktif"],
          ["done", "Tamamlanan"],
        ].map(([key, label]) => (
          <TouchableOpacity
            key={key}
            style={[styles.filter, filter === key && styles.filterActive]}
            onPress={() => setFilter(key)}
          >
            <Text style={[styles.filterText, filter === key && styles.filterTextActive]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator color="#764ba2" style={{ marginTop: 30 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          ListEmptyComponent={<Text style={styles.empty}>Henüz görev yok 🎉</Text>}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <TouchableOpacity style={styles.check} onPress={() => toggle(item)}>
                <Text style={styles.checkMark}>{item.done ? "☑" : "☐"}</Text>
              </TouchableOpacity>
              <Text style={[styles.todoText, item.done && styles.todoDone]}>{item.text}</Text>
              <TouchableOpacity onPress={() => remove(item.id)}>
                <Text style={styles.delete}>✕</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      <Text style={styles.count}>{remaining} görev kaldı</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: "#fff", margin: 12, borderRadius: 16, padding: 18 },
  topbar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  email: { color: "#888", fontSize: 13, flex: 1, marginRight: 10 },
  logout: { color: "#764ba2", fontSize: 14, fontWeight: "600" },
  title: { fontSize: 22, fontWeight: "700", color: "#333", marginVertical: 12 },
  inputRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  input: {
    flex: 1,
    borderWidth: 2,
    borderColor: "#e2e2e2",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    color: "#333",
  },
  addBtn: { backgroundColor: "#764ba2", borderRadius: 10, paddingHorizontal: 18, justifyContent: "center" },
  addBtnText: { color: "#fff", fontSize: 15, fontWeight: "600" },
  filters: { flexDirection: "row", gap: 6, marginBottom: 10 },
  filter: { flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: "#f0f0f0", alignItems: "center" },
  filterActive: { backgroundColor: "#764ba2" },
  filterText: { color: "#555", fontSize: 13 },
  filterTextActive: { color: "#fff", fontWeight: "600" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    gap: 10,
  },
  check: { width: 28 },
  checkMark: { fontSize: 22, color: "#764ba2" },
  todoText: { flex: 1, fontSize: 16, color: "#333" },
  todoDone: { textDecorationLine: "line-through", color: "#aaa" },
  delete: { color: "#d44", fontSize: 18, paddingHorizontal: 6 },
  empty: { textAlign: "center", color: "#bbb", fontStyle: "italic", marginTop: 24 },
  count: { color: "#888", fontSize: 13, marginTop: 10, textAlign: "center" },
});

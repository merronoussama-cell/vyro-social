import { useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, Image, useWindowDimensions } from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";

const stories = [
  { name: "Your story", color: "#25283A", own: true },
  { name: "maya", color: "#D18B75" },
  { name: "youssef", color: "#657B91" },
  { name: "lina", color: "#A27C9D" },
  { name: "adam", color: "#B68B57" },
  { name: "sara", color: "#648D7A" }
];
const posts = [
  { user: "maya.el", place: "Marrakech, Morocco", avatar: "M", color: "#D18B75", image: "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=1000", likes: "12.8K", caption: "A little pause between the mountains and the sky. ✨", tag: "#mymorocco" },
  { user: "the.frame", place: "Somewhere in nature", avatar: "F", color: "#657B91", image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1000", likes: "8,204", caption: "Collect moments, not things.", tag: "#explore" }
];

export default function Home() {
  const [tab, setTab] = useState("Home");
  const [liked, setLiked] = useState<number[]>([]);
  const [following, setFollowing] = useState<string[]>([]);
  const { width } = useWindowDimensions();
  const compact = width < 760;
  const toggleLike = (i: number) => setLiked(v => v.includes(i) ? v.filter(x => x !== i) : [...v, i]);
  const nav = [{ label: "Home", icon: "home" }, { label: "Discover", icon: "compass" }, { label: "Create", icon: "add-circle" }, { label: "Messages", icon: "chatbubble-ellipses" }, { label: "Profile", icon: "person" }] as const;

  return (
    <View style={{ flex: 1, backgroundColor: "#08090D" }}>
      <StatusBar style="light" />
      <View style={{ flex: 1, flexDirection: "row", maxWidth: 1440, width: "100%", alignSelf: "center" }}>
        {!compact && <View style={{ width: 245, borderRightWidth: 1, borderRightColor: "#1D2029", paddingHorizontal: 25, paddingTop: 34 }}>
          <Text style={{ color: "#F7F7FA", fontSize: 29, fontWeight: "900", letterSpacing: 3 }}>VYRO<Text style={{ color: "#9D8BFF" }}>.</Text></Text>
          <Text style={{ color: "#777B8C", fontSize: 11, letterSpacing: 2, marginTop: 5 }}>YOUR WORLD. YOUR MOMENTS.</Text>
          <View style={{ height: 55 }} />
          {nav.map(n => <Pressable key={n.label} onPress={() => setTab(n.label)} style={{ flexDirection: "row", alignItems: "center", gap: 17, paddingVertical: 16, paddingHorizontal: 13, borderRadius: 13, backgroundColor: tab === n.label ? "#191827" : "transparent", marginBottom: 7 }}>
            <Ionicons name={n.icon as any} size={22} color={tab === n.label ? "#B4A7FF" : "#9295A3"} />
            <Text style={{ color: tab === n.label ? "#F4F1FF" : "#A2A4B0", fontSize: 15, fontWeight: tab === n.label ? "700" : "500" }}>{n.label}</Text>
          </Pressable>)}
          <View style={{ flex: 1 }} />
          <Text style={{ color: "#626575", fontSize: 12, marginBottom: 25 }}>A new way to connect.</Text>
        </View>}
        <View style={{ flex: 1, maxWidth: 680, alignSelf: "center", width: "100%" }}>
          <View style={{ height: 66, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: "#1A1C25", flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            {compact ? <Text style={{ color: "#F7F7FA", fontSize: 24, fontWeight: "900", letterSpacing: 2 }}>VYRO<Text style={{ color: "#9D8BFF" }}>.</Text></Text> : <Text style={{ color: "#F3F2F8", fontSize: 17, fontWeight: "700" }}>{tab}</Text>}
            <View style={{ flexDirection: "row", gap: 19 }}>
              <Pressable><Ionicons name="search-outline" size={23} color="#E6E5EC" /></Pressable>
              <Pressable><Ionicons name="notifications-outline" size={23} color="#E6E5EC" /></Pressable>
            </View>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
            <View style={{ paddingTop: 22, paddingBottom: 19 }}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 18, gap: 17 }}>
                {stories.map((s, i) => <Pressable key={s.name} style={{ alignItems: "center", width: 62 }}>
                  <View style={{ width: 59, height: 59, borderRadius: 30, padding: 3, borderWidth: 2, borderColor: s.own ? "#383A46" : "#A18BFF" }}>
                    <View style={{ flex: 1, borderRadius: 25, backgroundColor: s.color, alignItems: "center", justifyContent: "center" }}>
                      {s.own ? <Ionicons name="add" size={27} color="#DAD8E5" /> : <Text style={{ color: "white", fontWeight: "800", fontSize: 19 }}>{s.name[0].toUpperCase()}</Text>}
                    </View>
                  </View>
                  <Text numberOfLines={1} style={{ color: "#A7A8B4", fontSize: 11, marginTop: 7 }}>{s.name}</Text>
                </Pressable>)}
              </ScrollView>
            </View>
            <View style={{ height: 1, backgroundColor: "#191B24" }} />
            {posts.map((p, i) => <View key={p.user} style={{ marginBottom: 26 }}>
              <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 17, paddingVertical: 14 }}>
                <View style={{ width: 39, height: 39, borderRadius: 20, backgroundColor: p.color, alignItems: "center", justifyContent: "center" }}><Text style={{ color: "white", fontWeight: "800" }}>{p.avatar}</Text></View>
                <View style={{ marginLeft: 11, flex: 1 }}>
                  <Text style={{ color: "#F2F1F7", fontWeight: "700", fontSize: 13 }}>{p.user}</Text>
                  <Text style={{ color: "#858796", fontSize: 11, marginTop: 3 }}>{p.place}</Text>
                </View>
                <Pressable><Ionicons name="ellipsis-horizontal" size={21} color="#B4B4C0" /></Pressable>
              </View>
              <Image source={{ uri: p.image }} resizeMode="cover" style={{ width: "100%", aspectRatio: 1.08, backgroundColor: "#171923" }} />
              <View style={{ paddingHorizontal: 17, paddingTop: 12 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 18 }}>
                  <Pressable onPress={() => toggleLike(i)}><Ionicons name={liked.includes(i) ? "heart" : "heart-outline"} size={25} color={liked.includes(i) ? "#FF6685" : "#F1F0F6"} /></Pressable>
                  <Pressable><Ionicons name="chatbubble-outline" size={23} color="#F1F0F6" /></Pressable>
                  <Pressable><Ionicons name="paper-plane-outline" size={23} color="#F1F0F6" /></Pressable>
                  <View style={{ flex: 1 }} />
                  <Pressable><Ionicons name="bookmark-outline" size={23} color="#F1F0F6" /></Pressable>
                </View>
                <Text style={{ color: "#EDECF3", fontSize: 12, fontWeight: "700", marginTop: 11 }}>{p.likes} likes</Text>
                <Text style={{ color: "#D4D3DC", fontSize: 13, marginTop: 7, lineHeight: 20 }}><Text style={{ fontWeight: "800", color: "#F5F4FA" }}>{p.user} </Text>{p.caption}</Text>
                <Text style={{ color: "#9C8BEB", fontSize: 12, marginTop: 5 }}>{p.tag}</Text>
                <Text style={{ color: "#707281", fontSize: 11, marginTop: 8 }}>View all comments</Text>
              </View>
            </View>)}
          </ScrollView>
        </View>
        {!compact && <View style={{ width: 300, padding: 25, paddingTop: 35 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 30 }}>
            <View style={{ width: 43, height: 43, borderRadius: 22, backgroundColor: "#7D6FC1", alignItems: "center", justifyContent: "center" }}><Text style={{ color: "white", fontWeight: "800" }}>V</Text></View>
            <View style={{ flex: 1 }}><Text style={{ color: "#F1F0F6", fontWeight: "700" }}>Welcome to VYRO</Text><Text style={{ color: "#858796", fontSize: 11, marginTop: 3 }}>Find your people.</Text></View>
          </View>
          <Text style={{ color: "#858796", fontWeight: "700", fontSize: 12, marginBottom: 18 }}>SUGGESTED FOR YOU</Text>
          {["nour.creates", "omar.visuals", "daily.wander"].map((name, i) => <View key={name} style={{ flexDirection: "row", alignItems: "center", marginBottom: 18 }}>
            <View style={{ width: 37, height: 37, borderRadius: 20, backgroundColor: ["#A27C9D", "#657B91", "#B68B57"][i], alignItems: "center", justifyContent: "center" }}><Text style={{ color: "white", fontWeight: "800" }}>{name[0].toUpperCase()}</Text></View>
            <Text style={{ color: "#D8D7E0", fontSize: 12, fontWeight: "600", marginLeft: 10, flex: 1 }}>{name}</Text>
            <Pressable onPress={() => setFollowing(v => v.includes(name) ? v.filter(x => x !== name) : [...v, name])}><Text style={{ color: "#A99AFF", fontSize: 11, fontWeight: "700" }}>{following.includes(name) ? "Following" : "Follow"}</Text></Pressable>
          </View>)}
          <View style={{ marginTop: 20, padding: 17, borderRadius: 16, backgroundColor: "#14141E", borderWidth: 1, borderColor: "#252333" }}>
            <Text style={{ color: "#DCD7FF", fontWeight: "800", fontSize: 14 }}>Make it yours.</Text>
            <Text style={{ color: "#8E8D9D", fontSize: 12, lineHeight: 19, marginTop: 7 }}>Your interests. Your community. Your VYRO.</Text>
          </View>
          <Text style={{ color: "#565866", fontSize: 10, marginTop: 30 }}>About · Privacy · Terms · © 2026 VYRO</Text>
        </View>}
      </View>
      {compact && <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 66, backgroundColor: "#101117", borderTopWidth: 1, borderTopColor: "#252631", flexDirection: "row", justifyContent: "space-around", alignItems: "center", paddingBottom: 5 }}>
        {nav.map(n => <Pressable key={n.label} onPress={() => setTab(n.label)} style={{ alignItems: "center", gap: 3 }}>
          <Ionicons name={n.icon as any} size={22} color={tab === n.label ? "#B4A7FF" : "#777A89"} />
          <Text style={{ color: tab === n.label ? "#C7BCFF" : "#777A89", fontSize: 9 }}>{n.label}</Text>
        </Pressable>)}
      </View>}
    </View>
  );
}
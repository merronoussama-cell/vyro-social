import { useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, Image, useWindowDimensions } from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";

const C = { bg: "#090811", panel: "#171126", panel2: "#211432", purple: "#A52BEE", lilac: "#B99AFF", text: "#F8F4FF", muted: "#A49AAF", line: "#30213F" };
const stories = [
  { name: "Add Story", color: "#A52BEE", own: true },
  { name: "Camina", color: "#D8759C" }, { name: "Ramo_22", color: "#3974C7" },
  { name: "Angela", color: "#E66D39" }, { name: "Ranulia", color: "#6A9B7D" }, { name: "Rose", color: "#A77CCB" }
];
const posts = [
  { user: "Aalone Chika", handle: "@aalonechika", avatar: "A", color: "#B85B83", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1100", likes: "1.5K", comments: "556", caption: "Your vibe shapes your feed — share a smile and watch the world light up.", tag: "#VYROcommunity" },
  { user: "Anjala Rodry", handle: "@anjalarodry", avatar: "J", color: "#5B7EA6", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1100", likes: "982", comments: "124", caption: "A new day, a new story. Make it yours.", tag: "#moments" }
];
const people = ["nour.creates", "omar.visuals", "daily.wander", "sara.art"];
const tiles = [
  "https://images.unsplash.com/photo-1531058020387-3be344556be6?w=600",
  "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=600",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=600",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600"
];

export default function Home() {
  const [tab, setTab] = useState("Home");
  const [liked, setLiked] = useState<number[]>([]);
  const [following, setFollowing] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const { width } = useWindowDimensions();
  const compact = width < 760;
  const nav = [{ label: "Home", icon: "home-outline" }, { label: "Discover", icon: "compass-outline" }, { label: "Create", icon: "add" }, { label: "Activity", icon: "heart-outline" }, { label: "Profile", icon: "person-outline" }] as const;
  const follow = (name: string) => setFollowing(v => v.includes(name) ? v.filter(x => x !== name) : [...v, name]);
  const Header = () => <View style={{ height: 66, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: C.line, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
    <View><Text style={{ color: C.text, fontSize: compact ? 25 : 19, fontWeight: "900", letterSpacing: 2.4 }}>VYRO<Text style={{ color: C.lilac }}>.</Text></Text>{!compact && <Text style={{ color: C.muted, fontSize: 8, letterSpacing: 1.5 }}>YOUR WORLD. YOUR MOMENTS.</Text>}</View>
    <View style={{ flexDirection: "row", gap: 18 }}><Pressable onPress={() => setTab("Discover")}><Ionicons name="search-outline" size={23} color={C.text} /></Pressable><Pressable onPress={() => setTab("Activity")}><Ionicons name="notifications-outline" size={23} color={C.text} /></Pressable></View>
  </View>;
  const StoryRow = () => <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 17, gap: 15, paddingVertical: 18 }}>
    {stories.map((s, i) => <Pressable key={s.name} style={{ alignItems: "center", width: 62 }}>
      <View style={{ width: 59, height: 59, borderRadius: 30, padding: 3, borderWidth: 2, borderColor: s.own ? "#6F3B91" : C.purple }}>
        <View style={{ flex: 1, borderRadius: 26, backgroundColor: s.color, alignItems: "center", justifyContent: "center" }}>{s.own ? <Ionicons name="add" size={27} color="white" /> : <Text style={{ color: "white", fontWeight: "800", fontSize: 19 }}>{s.name[0]}</Text>}</View>
      </View><Text numberOfLines={1} style={{ color: C.muted, fontSize: 10, marginTop: 6 }}>{s.name}</Text>
    </Pressable>)}
  </ScrollView>;
  const Feed = () => <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 95 }}><StoryRow />{posts.map((p, i) => <View key={p.user} style={{ marginBottom: 22 }}>
    <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12 }}>
      <View style={{ width: 40, height: 40, borderRadius: 22, backgroundColor: p.color, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: C.purple }}><Text style={{ color: "white", fontWeight: "900" }}>{p.avatar}</Text></View>
      <View style={{ marginLeft: 10, flex: 1 }}><Text style={{ color: C.text, fontWeight: "800", fontSize: 13 }}>{p.user} <Ionicons name="checkmark-circle" size={12} color={C.lilac} /></Text><Text style={{ color: C.muted, fontSize: 10, marginTop: 2 }}>{p.handle} · Suggested for you</Text></View>
      <Pressable><Ionicons name="ellipsis-vertical" size={19} color={C.muted} /></Pressable>
    </View>
    <Image source={{ uri: p.image }} resizeMode="cover" style={{ width: "100%", aspectRatio: 0.98, backgroundColor: C.panel }} />
    <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 18 }}>
        <Pressable onPress={() => setLiked(v => v.includes(i) ? v.filter(x => x !== i) : [...v, i])}><Ionicons name={liked.includes(i) ? "heart" : "heart-outline"} size={25} color={liked.includes(i) ? "#FF4F8B" : C.text} /></Pressable>
        <Pressable><Ionicons name="chatbubble-ellipses-outline" size={23} color={C.text} /></Pressable><Pressable><Ionicons name="paper-plane-outline" size={23} color={C.text} /></Pressable><View style={{ flex: 1 }} /><Pressable><Ionicons name="bookmark-outline" size={23} color={C.text} /></Pressable>
      </View>
      <Text style={{ color: C.text, fontSize: 12, fontWeight: "800", marginTop: 10 }}>{p.likes} likes · {p.comments} comments</Text>
      <Text style={{ color: "#E3DDEA", fontSize: 12, marginTop: 7, lineHeight: 19 }}><Text style={{ color: C.text, fontWeight: "800" }}>{p.user} </Text>{p.caption}</Text><Text style={{ color: C.lilac, fontSize: 11, marginTop: 5 }}>{p.tag}</Text>
    </View>
  </View>)}</ScrollView>;
  const Discover = () => <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 90 }}>
    <TextInput value={query} onChangeText={setQuery} placeholder="Search people, videos, places..." placeholderTextColor="#81778D" style={{ backgroundColor: "#211B2A", borderRadius: 25, paddingHorizontal: 18, height: 48, color: C.text, borderWidth: 1, borderColor: C.line }} />
    <Text style={{ color: C.text, fontSize: 17, fontWeight: "800", marginTop: 24, marginBottom: 13 }}>Trending videos</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
      {[0,1,2].map(i => <Pressable key={i} style={{ width: 155, height: 205, borderRadius: 15, overflow: "hidden", backgroundColor: C.panel }}><Image source={{ uri: ["https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500","https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=500","https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500"][i] }} style={{ width: "100%", height: "100%" }} /><View style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: 10, backgroundColor: "#090811AA" }}><Text style={{ color: "white", fontWeight: "700", fontSize: 11 }}>Featured creator</Text><Text style={{ color: "#D3C5E5", fontSize: 10 }}>Watch now ▶</Text></View></Pressable>)}
    </ScrollView>
    <Text style={{ color: C.text, fontSize: 17, fontWeight: "800", marginTop: 26, marginBottom: 14 }}>Who to follow</Text>
    {people.filter(p => p.toLowerCase().includes(query.toLowerCase())).map((name, i) => <View key={name} style={{ flexDirection: "row", alignItems: "center", marginBottom: 15 }}>
      <View style={{ width: 42, height: 42, borderRadius: 22, backgroundColor: ["#A45B9A","#5078A7","#B47B53","#638C77"][i], alignItems: "center", justifyContent: "center" }}><Text style={{ color: "white", fontWeight: "900" }}>{name[0].toUpperCase()}</Text></View><View style={{ flex: 1, marginLeft: 11 }}><Text style={{ color: C.text, fontWeight: "700", fontSize: 12 }}>{name}</Text><Text style={{ color: C.muted, fontSize: 10 }}>Creator · 19K followers</Text></View>
      <Pressable onPress={() => follow(name)} style={{ backgroundColor: following.includes(name) ? C.panel2 : C.purple, borderRadius: 20, paddingHorizontal: 15, paddingVertical: 7 }}><Text style={{ color: "white", fontSize: 10, fontWeight: "800" }}>{following.includes(name) ? "Following" : "Follow"}</Text></Pressable>
    </View>)}
    <Text style={{ color: C.text, fontSize: 17, fontWeight: "800", marginTop: 17, marginBottom: 13 }}>Explore</Text><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{["Travel","Style","Sports","Art","Food","Music"].map(x => <Pressable key={x} style={{ backgroundColor: C.panel2, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 18, borderWidth: 1, borderColor: C.line }}><Text style={{ color: C.lilac, fontSize: 11 }}>{x}</Text></Pressable>)}</View>
  </ScrollView>;
  const Profile = () => <ScrollView contentContainerStyle={{ paddingBottom: 90 }}>
    <View style={{ backgroundColor: "#241333", padding: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
      <View style={{ alignItems: "center", paddingTop: 10 }}><View style={{ width: 94, height: 94, borderRadius: 50, borderWidth: 3, borderColor: C.purple, backgroundColor: "#754B9A", alignItems: "center", justifyContent: "center" }}><Text style={{ color: "white", fontSize: 34, fontWeight: "900" }}>V</Text></View><Text style={{ color: C.text, fontSize: 20, fontWeight: "900", marginTop: 12 }}>VYRO Creator</Text><Text style={{ color: C.lilac, fontSize: 12 }}>@yourhandle</Text><Text style={{ color: "#D7CBE4", fontSize: 11, marginTop: 10 }}>Your world. Your moments. ✨</Text></View>
      <View style={{ flexDirection: "row", justifyContent: "space-around", marginTop: 24 }}><Stat n="24" t="Posts" /><Stat n="1.4M" t="Followers" /><Stat n="320" t="Following" /></View>
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 10, marginTop: 20 }}><Pressable style={{ backgroundColor: C.purple, paddingHorizontal: 28, paddingVertical: 10, borderRadius: 20 }}><Text style={{ color: "white", fontWeight: "800", fontSize: 12 }}>Edit profile</Text></Pressable><Pressable style={{ borderWidth: 1, borderColor: "#785B91", paddingHorizontal: 22, paddingVertical: 10, borderRadius: 20 }}><Text style={{ color: C.text, fontSize: 12 }}>Share profile</Text></Pressable></View>
    </View>
    <View style={{ flexDirection: "row", justifyContent: "space-around", padding: 16 }}><Ionicons name="grid" size={22} color={C.lilac} /><Ionicons name="videocam-outline" size={22} color={C.muted} /><Ionicons name="heart-outline" size={22} color={C.muted} /><Ionicons name="bookmark-outline" size={22} color={C.muted} /></View>
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 3, paddingHorizontal: 3 }}>{[0,1,2,3,4,5].map(i => <Image key={i} source={{ uri: ["https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400","https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=400","https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400","https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400","https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=400","https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400"][i]}} style={{ width: "32.8%", aspectRatio: 1, backgroundColor: C.panel }} />)}</View>
  </ScrollView>;
  const Messages = () => <ScrollView contentContainerStyle={{ padding: 18 }}><TextInput placeholder="Search messages" placeholderTextColor={C.muted} style={{ backgroundColor: C.panel2, color: C.text, borderRadius: 22, padding: 14, marginBottom: 20 }} />{["Emilie","Anna","John","Samanta J."].map((n,i)=><Pressable key={n} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 14, borderBottomWidth: 1, borderColor: C.line }}><View style={{ width: 48, height: 48, borderRadius: 25, backgroundColor: ["#B66B91","#8A6DB3","#5A83A2","#A67C59"][i], alignItems: "center", justifyContent: "center" }}><Text style={{ color: "white", fontWeight: "900" }}>{n[0]}</Text></View><View style={{ flex: 1, marginLeft: 12 }}><Text style={{ color: C.text, fontWeight: "800" }}>{n}</Text><Text style={{ color: C.muted, fontSize: 11, marginTop: 4 }}>Send a message and start connecting.</Text></View><Ionicons name="chevron-forward" color={C.muted} size={18} /></Pressable>)}</ScrollView>;
  const Activity = () => <View style={{ padding: 20 }}><Text style={{ color: C.text, fontSize: 18, fontWeight: "800", marginBottom: 20 }}>Activity</Text>{["Welcome to VYRO","Your community is waiting","Discover creators and moments"].map(x=><View key={x} style={{ padding: 16, backgroundColor: C.panel, borderRadius: 14, marginBottom: 10 }}><Text style={{ color: C.text, fontWeight: "700" }}>{x}</Text><Text style={{ color: C.muted, fontSize: 11, marginTop: 5 }}>Stay connected with the people and content you love.</Text></View>)}</View>;
  return <View style={{ flex: 1, backgroundColor: C.bg }}><StatusBar style="light" /><View style={{ flex: 1, flexDirection: "row", maxWidth: 1440, width: "100%", alignSelf: "center" }}>
    {!compact && <View style={{ width: 245, borderRightWidth: 1, borderRightColor: C.line, paddingHorizontal: 22, paddingTop: 32 }}><Text style={{ color: C.text, fontSize: 29, fontWeight: "900", letterSpacing: 3 }}>VYRO<Text style={{ color: C.purple }}>.</Text></Text><Text style={{ color: C.muted, fontSize: 9, letterSpacing: 1.3, marginTop: 4 }}>YOUR WORLD. YOUR MOMENTS.</Text><View style={{ height: 45 }} />{nav.map(n=><Pressable key={n.label} onPress={()=>setTab(n.label)} style={{ flexDirection: "row", alignItems: "center", gap: 16, padding: 14, borderRadius: 14, backgroundColor: tab===n.label ? "#29163A" : "transparent", marginBottom: 8 }}><Ionicons name={n.icon as any} size={22} color={tab===n.label ? C.lilac : C.muted} /><Text style={{ color: tab===n.label ? C.text : "#B5ACBF", fontWeight: tab===n.label ? "800" : "500" }}>{n.label}</Text></Pressable>)}</View>}
    <View style={{ flex: 1, maxWidth: 680, width: "100%", alignSelf: "center" }}><Header />{tab==="Home" ? <Feed /> : tab==="Discover" ? <Discover /> : tab==="Profile" ? <Profile /> : tab==="Messages" ? <Messages /> : tab==="Activity" ? <Activity /> : <View style={{ padding: 25 }}><Text style={{ color: C.text, fontSize: 20, fontWeight: "800" }}>Create a moment</Text><Text style={{ color: C.muted, marginTop: 8 }}>Share a photo or video with your community.</Text><Pressable onPress={()=>setTab("Home")} style={{ marginTop: 22, backgroundColor: C.purple, padding: 14, borderRadius: 24, alignItems: "center" }}><Text style={{ color: "white", fontWeight: "800" }}>Continue</Text></Pressable></View>}</View>
    {!compact && <View style={{ width: 285, padding: 23, paddingTop: 35 }}><Text style={{ color: C.text, fontWeight: "800", fontSize: 15, marginBottom: 18 }}>People you may know</Text>{people.slice(0,3).map((name,i)=><View key={name} style={{ flexDirection: "row", alignItems: "center", marginBottom: 17 }}><View style={{ width: 38, height: 38, borderRadius: 20, backgroundColor: ["#A45B9A","#5078A7","#B47B53"][i], alignItems: "center", justifyContent: "center" }}><Text style={{ color: "white", fontWeight: "900" }}>{name[0].toUpperCase()}</Text></View><Text style={{ color: C.text, fontSize: 11, fontWeight: "700", marginLeft: 9, flex: 1 }}>{name}</Text><Pressable onPress={()=>follow(name)}><Text style={{ color: C.lilac, fontSize: 10, fontWeight: "800" }}>{following.includes(name) ? "Following" : "Follow"}</Text></Pressable></View>)}<View style={{ backgroundColor: C.panel, borderRadius: 18, padding: 16, marginTop: 20, borderWidth: 1, borderColor: C.line }}><Text style={{ color: C.lilac, fontWeight: "900" }}>Find your people.</Text><Text style={{ color: C.muted, fontSize: 11, lineHeight: 18, marginTop: 7 }}>Discover new creators, communities and moments around the world.</Text></View></View>}
  </View>
  {compact && <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 66, backgroundColor: "#160F20", borderTopWidth: 1, borderTopColor: C.line, flexDirection: "row", justifyContent: "space-around", alignItems: "center", paddingBottom: 5 }}>{nav.map(n=><Pressable key={n.label} onPress={()=>setTab(n.label)} style={{ alignItems: "center", gap: 3 }}><View style={{ width: 35, height: 32, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: n.label==="Create" ? C.purple : "transparent" }}><Ionicons name={n.icon as any} size={n.label==="Create" ? 24 : 21} color={tab===n.label ? C.lilac : n.label==="Create" ? "white" : "#91869F"} /></View><Text style={{ color: tab===n.label ? C.lilac : "#91869F", fontSize: 9 }}>{n.label}</Text></Pressable>)}</View>}
  </View>;
}
function Stat({ n, t }: { n: string; t: string }) { return <View style={{ alignItems: "center" }}><Text style={{ color: "#FFF", fontWeight: "900", fontSize: 17 }}>{n}</Text><Text style={{ color: "#B9A9C8", fontSize: 10, marginTop: 4 }}>{t}</Text></View>; }

import { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, Share, useWindowDimensions, KeyboardAvoidingView, Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

type Tab = "Home" | "Explore" | "Create" | "Inbox" | "Activity" | "Profile" | "Settings" | "Comments";
type Post = { id: string; caption: string; createdAt: string; likes: number; liked: boolean; saved: boolean; comments: string[] };

const C = {
  bg: "#09070F", surface: "#15111D", surface2: "#20182B", line: "#30263B",
  purple: "#A855F7", purpleSoft: "#D8B4FE", text: "#F8F5FC", muted: "#9D93A8",
  danger: "#FB7185", white: "#FFFFFF"
};

const nav: { label: Tab; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: "Home", icon: "home-outline" },
  { label: "Explore", icon: "compass-outline" },
  { label: "Create", icon: "add-circle-outline" },
  { label: "Inbox", icon: "chatbubble-ellipses-outline" },
  { label: "Profile", icon: "person-circle-outline" }
];

export default function Home() {
  const { width } = useWindowDimensions();
  const compact = width < 760;
  const [tab, setTab] = useState<Tab>("Home");
  const [posts, setPosts] = useState<Post[]>([]);
  const [caption, setCaption] = useState("");
  const [search, setSearch] = useState("");
  const [commentText, setCommentText] = useState("");
  const [activePost, setActivePost] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("Your name");
  const [handle, setHandle] = useState("yourhandle");
  const [editingProfile, setEditingProfile] = useState(false);

  const visiblePosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(p => p.caption.toLowerCase().includes(q));
  }, [posts, search]);

  const selectedPost = posts.find(p => p.id === activePost);

  const go = (next: Tab) => {
    setTab(next);
    if (next !== "Comments") setActivePost(null);
  };

  const publish = () => {
    const value = caption.trim();
    if (!value) return;
    const post: Post = {
      id: String(Date.now()), caption: value, createdAt: "Just now",
      likes: 0, liked: false, saved: false, comments: []
    };
    setPosts(current => [post, ...current]);
    setCaption("");
    setTab("Home");
  };

  const toggleLike = (id: string) => setPosts(current => current.map(p =>
    p.id === id ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p
  ));

  const toggleSave = (id: string) => setPosts(current => current.map(p =>
    p.id === id ? { ...p, saved: !p.saved } : p
  ));

  const addComment = () => {
    if (!activePost || !commentText.trim()) return;
    setPosts(current => current.map(p => p.id === activePost ? { ...p, comments: [...p.comments, commentText.trim()] } : p));
    setCommentText("");
  };

  const sharePost = async (post: Post) => {
    try { await Share.share({ message: post.caption }); } catch {}
  };

  const IconButton = ({ icon, onPress, label }: { icon: keyof typeof Ionicons.glyphMap; onPress: () => void; label: string }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={10} style={{ padding: 7 }}>
      <Ionicons name={icon} size={21} color={C.text} />
    </Pressable>
  );

  const Header = () => (
    <View style={{ height: 68, paddingHorizontal: compact ? 18 : 25, borderBottomWidth: 1, borderBottomColor: C.line, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <Pressable onPress={() => go("Home")} accessibilityRole="button" accessibilityLabel="JOINA home">
        <Text style={{ color: C.text, fontSize: compact ? 25 : 23, fontWeight: "900", letterSpacing: 2.5 }}>JOINA<Text style={{ color: C.purple }}>.</Text></Text>
        {!compact && <Text style={{ color: C.muted, fontSize: 8, letterSpacing: 1.7, marginTop: 1 }}>WHERE PEOPLE CONNECT.</Text>}
      </Pressable>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <IconButton icon="search-outline" label="Search" onPress={() => go("Explore")} />
        <IconButton icon="notifications-outline" label="Activity" onPress={() => go("Activity")} />
        {!compact && <IconButton icon="settings-outline" label="Settings" onPress={() => go("Settings")} />}
      </View>
    </View>
  );

  const EmptyState = ({ icon, title, body, action, actionLabel }: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string; action?: () => void; actionLabel?: string }) => (
    <View style={{ alignItems: "center", paddingHorizontal: 28, paddingVertical: 48 }}>
      <View style={{ width: 76, height: 76, borderRadius: 25, backgroundColor: "#241632", borderWidth: 1, borderColor: "#51336D", alignItems: "center", justifyContent: "center", marginBottom: 19 }}>
        <Ionicons name={icon} size={31} color={C.purpleSoft} />
      </View>
      <Text style={{ color: C.text, fontSize: 19, fontWeight: "800", textAlign: "center" }}>{title}</Text>
      <Text style={{ color: C.muted, fontSize: 13, lineHeight: 21, textAlign: "center", marginTop: 9, maxWidth: 330 }}>{body}</Text>
      {action && actionLabel && <Pressable onPress={action} style={{ backgroundColor: C.purple, borderRadius: 24, paddingHorizontal: 23, paddingVertical: 12, marginTop: 22 }}><Text style={{ color: C.white, fontWeight: "800", fontSize: 12 }}>{actionLabel}</Text></Pressable>}
    </View>
  );

  const PostCard = ({ post }: { post: Post }) => (
    <View style={{ backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 19, marginBottom: 15, overflow: "hidden" }}>
      <View style={{ flexDirection: "row", alignItems: "center", padding: 15 }}>
        <View style={{ width: 39, height: 39, borderRadius: 20, backgroundColor: "#342044", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#68418A" }}>
          <Text style={{ color: C.purpleSoft, fontWeight: "900", fontSize: 16 }}>{displayName.slice(0, 1).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={{ color: C.text, fontSize: 13, fontWeight: "800" }}>{displayName}</Text>
          <Text style={{ color: C.muted, fontSize: 10, marginTop: 3 }}>@{handle} · {post.createdAt}</Text>
        </View>
        <IconButton icon="ellipsis-horizontal" label="Post options" onPress={() => go("Settings")} />
      </View>
      <View style={{ paddingHorizontal: 16, paddingBottom: 15 }}>
        <Text style={{ color: "#EDE7F3", fontSize: 14, lineHeight: 23 }}>{post.caption}</Text>
      </View>
      <View style={{ height: 1, backgroundColor: C.line, marginHorizontal: 15 }} />
      <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 11, paddingVertical: 8 }}>
        <Pressable onPress={() => toggleLike(post.id)} style={{ flexDirection: "row", alignItems: "center", gap: 5, padding: 5 }}>
          <Ionicons name={post.liked ? "heart" : "heart-outline"} size={21} color={post.liked ? C.danger : C.text} />
          <Text style={{ color: C.muted, fontSize: 11 }}>{post.likes}</Text>
        </Pressable>
        <Pressable onPress={() => { setActivePost(post.id); go("Comments"); }} style={{ flexDirection: "row", alignItems: "center", gap: 5, padding: 5, marginLeft: 10 }}>
          <Ionicons name="chatbubble-outline" size={20} color={C.text} />
          <Text style={{ color: C.muted, fontSize: 11 }}>{post.comments.length}</Text>
        </Pressable>
        <IconButton icon="paper-plane-outline" label="Share post" onPress={() => sharePost(post)} />
        <View style={{ flex: 1 }} />
        <IconButton icon={post.saved ? "bookmark" : "bookmark-outline"} label={post.saved ? "Unsave post" : "Save post"} onPress={() => toggleSave(post.id)} />
      </View>
      {post.comments.length > 0 && <Pressable onPress={() => { setActivePost(post.id); go("Comments"); }} style={{ paddingHorizontal: 16, paddingBottom: 13 }}><Text style={{ color: C.muted, fontSize: 11 }}>View {post.comments.length} comments</Text></Pressable>}
    </View>
  );

  const HomeScreen = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: compact ? 14 : 22, paddingBottom: 100 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <View><Text style={{ color: C.text, fontSize: 21, fontWeight: "900" }}>Your feed</Text><Text style={{ color: C.muted, fontSize: 11, marginTop: 4 }}>A place for your moments.</Text></View>
        <Pressable onPress={() => go("Create")} style={{ flexDirection: "row", alignItems: "center", gap: 7, backgroundColor: "#29183A", borderWidth: 1, borderColor: "#5D3979", paddingHorizontal: 13, paddingVertical: 9, borderRadius: 22 }}>
          <Ionicons name="add" size={17} color={C.purpleSoft} /><Text style={{ color: C.purpleSoft, fontSize: 11, fontWeight: "800" }}>Create</Text>
        </Pressable>
      </View>
      <View style={{ backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 17, padding: 14, marginBottom: 18 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View style={{ width: 38, height: 38, borderRadius: 20, backgroundColor: "#342044", alignItems: "center", justifyContent: "center" }}><Ionicons name="person" size={18} color={C.purpleSoft} /></View>
          <Pressable onPress={() => go("Create")} style={{ flex: 1, backgroundColor: C.surface2, borderRadius: 22, paddingHorizontal: 14, paddingVertical: 11 }}><Text style={{ color: C.muted, fontSize: 12 }}>Share something with JOINA...</Text></Pressable>
          <IconButton icon="image-outline" label="Create a post" onPress={() => go("Create")} />
        </View>
      </View>
      {posts.length ? posts.map(post => <PostCard key={post.id} post={post} />) : <EmptyState icon="planet-outline" title="Your feed starts here" body="There are no posts yet. Create the first moment and it will appear here. No sample accounts or invented activity are shown." action={() => go("Create")} actionLabel="Create your first post" />}
      <Text style={{ color: C.muted, fontSize: 10, textAlign: "center", marginTop: 8 }}>Posts created here are currently stored only in this open session.</Text>
    </ScrollView>
  );

  const ExploreScreen = () => (
    <ScrollView contentContainerStyle={{ padding: compact ? 16 : 24, paddingBottom: 100 }}>
      <Text style={{ color: C.text, fontSize: 22, fontWeight: "900" }}>Explore</Text>
      <Text style={{ color: C.muted, fontSize: 12, marginTop: 5, marginBottom: 19 }}>Find moments and people across JOINA.</Text>
      <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 15, paddingHorizontal: 14, height: 50 }}>
        <Ionicons name="search" size={19} color={C.muted} />
        <TextInput value={search} onChangeText={setSearch} placeholder="Search posts..." placeholderTextColor={C.muted} style={{ flex: 1, color: C.text, marginLeft: 10, fontSize: 13, outlineStyle: "none" as any }} />
        {search.length > 0 && <IconButton icon="close-circle" label="Clear search" onPress={() => setSearch("")} />}
      </View>
      <Text style={{ color: C.muted, fontSize: 11, marginTop: 19, marginBottom: 10 }}>{search ? "Matching posts from this session" : "Posts from this session"}</Text>
      {visiblePosts.length ? visiblePosts.map(post => <PostCard key={post.id} post={post} />) : <EmptyState icon="search-outline" title={search ? "No results" : "Nothing to explore yet"} body={search ? "No session posts match this search." : "When posts are available, they will appear here. Public discovery will be connected to the database later."} />}
    </ScrollView>
  );

  const CreateScreen = () => (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: compact ? 17 : 25, paddingBottom: 110 }}>
        <Text style={{ color: C.text, fontSize: 22, fontWeight: "900" }}>Create a post</Text>
        <Text style={{ color: C.muted, fontSize: 12, marginTop: 5 }}>Share a thought with your community.</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 11, marginTop: 25, marginBottom: 15 }}>
          <View style={{ width: 43, height: 43, borderRadius: 22, backgroundColor: "#342044", alignItems: "center", justifyContent: "center" }}><Ionicons name="person" size={19} color={C.purpleSoft} /></View>
          <View><Text style={{ color: C.text, fontSize: 13, fontWeight: "800" }}>{displayName}</Text><Text style={{ color: C.muted, fontSize: 10 }}>@{handle}</Text></View>
        </View>
        <TextInput value={caption} onChangeText={setCaption} multiline textAlignVertical="top" placeholder="What's happening in your world?" placeholderTextColor={C.muted} style={{ minHeight: 190, color: C.text, backgroundColor: C.surface, borderColor: C.line, borderWidth: 1, borderRadius: 17, padding: 16, fontSize: 14, lineHeight: 23, outlineStyle: "none" as any }} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 14 }}>
          <Ionicons name="information-circle-outline" size={17} color={C.purpleSoft} />
          <Text style={{ color: C.muted, fontSize: 10, flex: 1 }}>Image and video uploads will be added with media storage. This first version publishes text posts only.</Text>
        </View>
        <Pressable disabled={!caption.trim()} onPress={publish} style={{ backgroundColor: caption.trim() ? C.purple : "#493653", borderRadius: 25, paddingVertical: 14, alignItems: "center", marginTop: 8 }}>
          <Text style={{ color: C.white, fontSize: 13, fontWeight: "900" }}>Publish post</Text>
        </Pressable>
        <Text style={{ color: C.muted, fontSize: 10, textAlign: "center", marginTop: 12 }}>Session-only preview · Not yet saved to an account</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  const ProfileScreen = () => (
    <ScrollView contentContainerStyle={{ padding: compact ? 17 : 25, paddingBottom: 100 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ color: C.text, fontSize: 22, fontWeight: "900" }}>Profile</Text>
        <IconButton icon="settings-outline" label="Settings" onPress={() => go("Settings")} />
      </View>
      <View style={{ alignItems: "center", marginTop: 27 }}>
        <View style={{ width: 88, height: 88, borderRadius: 45, backgroundColor: "#342044", borderWidth: 2, borderColor: C.purple, alignItems: "center", justifyContent: "center" }}><Ionicons name="person" size={37} color={C.purpleSoft} /></View>
        <Text style={{ color: C.text, fontSize: 19, fontWeight: "900", marginTop: 13 }}>{displayName}</Text>
        <Text style={{ color: C.purpleSoft, fontSize: 12, marginTop: 3 }}>@{handle}</Text>
        <Text style={{ color: C.muted, fontSize: 11, marginTop: 8 }}>Your JOINA profile</Text>
        <Pressable onPress={() => setEditingProfile(v => !v)} style={{ marginTop: 17, borderWidth: 1, borderColor: "#69458A", borderRadius: 22, paddingHorizontal: 21, paddingVertical: 10 }}><Text style={{ color: C.purpleSoft, fontSize: 11, fontWeight: "800" }}>{editingProfile ? "Close editor" : "Edit profile"}</Text></Pressable>
      </View>
      {editingProfile && <View style={{ marginTop: 23, backgroundColor: C.surface, borderColor: C.line, borderWidth: 1, borderRadius: 16, padding: 15, gap: 12 }}>
        <Text style={{ color: C.text, fontWeight: "800", fontSize: 13 }}>Profile details</Text>
        <TextInput value={displayName} onChangeText={setDisplayName} placeholder="Display name" placeholderTextColor={C.muted} style={{ color: C.text, backgroundColor: C.surface2, padding: 12, borderRadius: 10, outlineStyle: "none" as any }} />
        <TextInput value={handle} onChangeText={setHandle} placeholder="Username" placeholderTextColor={C.muted} autoCapitalize="none" style={{ color: C.text, backgroundColor: C.surface2, padding: 12, borderRadius: 10, outlineStyle: "none" as any }} />
        <Text style={{ color: C.muted, fontSize: 10 }}>These changes are temporary and will reset when this session ends.</Text>
      </View>}
      <View style={{ marginTop: 30, borderTopWidth: 1, borderColor: C.line, paddingTop: 18 }}>
        <Text style={{ color: C.text, fontSize: 14, fontWeight: "800", marginBottom: 13 }}>Your posts · {posts.length}</Text>
        {posts.length ? posts.map(post => <PostCard key={post.id} post={post} />) : <EmptyState icon="grid-outline" title="No posts yet" body="Your posts will appear here after you create them." action={() => go("Create")} actionLabel="Create a post" />}
      </View>
    </ScrollView>
  );

  const CommentsScreen = () => (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 17, borderBottomWidth: 1, borderColor: C.line, flexDirection: "row", alignItems: "center", gap: 12 }}>
        <IconButton icon="arrow-back" label="Back" onPress={() => go("Home")} />
        <Text style={{ color: C.text, fontSize: 17, fontWeight: "900" }}>Comments</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 17, paddingBottom: 20 }}>
        {selectedPost ? <><Text style={{ color: C.text, fontSize: 13, lineHeight: 22, marginBottom: 17 }}>{selectedPost.caption}</Text>{selectedPost.comments.length ? selectedPost.comments.map((comment, i) => <View key={String(i)} style={{ backgroundColor: C.surface, borderRadius: 12, padding: 13, marginBottom: 9 }}><Text style={{ color: C.text, fontSize: 12 }}>{comment}</Text></View>) : <EmptyState icon="chatbubble-ellipses-outline" title="No comments yet" body="Start the conversation." />}</> : <EmptyState icon="chatbubble-outline" title="Post not found" body="Return to your feed and select a post." />}
      </ScrollView>
      {selectedPost && <View style={{ flexDirection: "row", alignItems: "center", padding: 12, borderTopWidth: 1, borderColor: C.line, gap: 9 }}>
        <TextInput value={commentText} onChangeText={setCommentText} placeholder="Write a comment..." placeholderTextColor={C.muted} style={{ flex: 1, backgroundColor: C.surface, color: C.text, borderRadius: 22, paddingHorizontal: 15, paddingVertical: 11, outlineStyle: "none" as any }} />
        <Pressable onPress={addComment} disabled={!commentText.trim()} style={{ backgroundColor: commentText.trim() ? C.purple : C.surface2, borderRadius: 20, padding: 11 }}><Ionicons name="send" size={17} color={C.white} /></Pressable>
      </View>}
    </View>
  );

  const SimpleScreen = ({ title, icon, body, action, actionLabel }: { title: string; icon: keyof typeof Ionicons.glyphMap; body: string; action?: () => void; actionLabel?: string }) => (
    <ScrollView contentContainerStyle={{ padding: compact ? 17 : 25 }}>
      <Text style={{ color: C.text, fontSize: 22, fontWeight: "900" }}>{title}</Text>
      <EmptyState icon={icon} title={title === "Inbox" ? "Your messages will live here" : title === "Activity" ? "You're all caught up" : "Not connected yet"} body={body} action={action} actionLabel={actionLabel} />
    </ScrollView>
  );

  const SettingsScreen = () => (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Text style={{ color: C.text, fontSize: 22, fontWeight: "900", marginBottom: 18 }}>Settings</Text>
      {[{ title: "Account", detail: "Account creation and sign-in are not connected yet.", icon: "person-outline" as const }, { title: "Privacy", detail: "Privacy controls will be available after accounts are connected.", icon: "lock-closed-outline" as const }, { title: "Notifications", detail: "No notifications are connected.", icon: "notifications-outline" as const }, { title: "About JOINA", detail: "A place where people connect.", icon: "information-circle-outline" as const }].map(item => <View key={item.title} style={{ flexDirection: "row", alignItems: "center", padding: 15, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 14, marginBottom: 10, gap: 12 }}><Ionicons name={item.icon} size={21} color={C.purpleSoft} /><View style={{ flex: 1 }}><Text style={{ color: C.text, fontSize: 13, fontWeight: "800" }}>{item.title}</Text><Text style={{ color: C.muted, fontSize: 10, marginTop: 4, lineHeight: 16 }}>{item.detail}</Text></View></View>)}
      <Pressable onPress={() => go("Profile")} style={{ padding: 13, alignItems: "center" }}><Text style={{ color: C.purpleSoft, fontSize: 12, fontWeight: "800" }}>Back to profile</Text></Pressable>
    </ScrollView>
  );

  const screen = tab === "Home" ? <HomeScreen /> : tab === "Explore" ? <ExploreScreen /> : tab === "Create" ? <CreateScreen /> : tab === "Profile" ? <ProfileScreen /> : tab === "Comments" ? <CommentsScreen /> : tab === "Settings" ? <SettingsScreen /> : tab === "Inbox" ? <SimpleScreen title="Inbox" icon="chatbubbles-outline" body="Messaging will be connected after user accounts and the database are added. No sample conversations are displayed." /> : <SimpleScreen title="Activity" icon="notifications-outline" body="There are no notifications yet. Activity will show real follows, likes and comments after the account system is connected." />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={["top", "left", "right"]}>
      <StatusBar style="light" />
      <View style={{ flex: 1, flexDirection: "row", maxWidth: 1440, width: "100%", alignSelf: "center" }}>
        {!compact && <View style={{ width: 235, borderRightWidth: 1, borderColor: C.line, paddingHorizontal: 18, paddingTop: 28 }}>
          <Pressable onPress={() => go("Home")}><Text style={{ color: C.text, fontSize: 29, fontWeight: "900", letterSpacing: 3 }}>JOINA<Text style={{ color: C.purple }}>.</Text></Text><Text style={{ color: C.muted, fontSize: 8, letterSpacing: 1.5, marginTop: 3 }}>WHERE PEOPLE CONNECT.</Text></Pressable>
          <View style={{ height: 38 }} />
          {nav.map(item => <Pressable key={item.label} onPress={() => go(item.label)} style={{ flexDirection: "row", alignItems: "center", gap: 14, padding: 13, borderRadius: 13, backgroundColor: tab === item.label ? "#29183A" : "transparent", marginBottom: 7 }}>
            <Ionicons name={item.icon} size={21} color={tab === item.label ? C.purpleSoft : C.muted} /><Text style={{ color: tab === item.label ? C.text : C.muted, fontSize: 13, fontWeight: tab === item.label ? "800" : "500" }}>{item.label}</Text>
          </Pressable>)}
          <Pressable onPress={() => go("Activity")} style={{ flexDirection: "row", alignItems: "center", gap: 14, padding: 13, borderRadius: 13, backgroundColor: tab === "Activity" ? "#29183A" : "transparent", marginTop: 2 }}><Ionicons name="heart-outline" size={21} color={tab === "Activity" ? C.purpleSoft : C.muted} /><Text style={{ color: tab === "Activity" ? C.text : C.muted, fontSize: 13 }}>Activity</Text></Pressable>
          <Pressable onPress={() => go("Settings")} style={{ position: "absolute", bottom: 22, left: 18, right: 18, flexDirection: "row", alignItems: "center", gap: 13, padding: 13 }}><Ionicons name="settings-outline" size={21} color={C.muted} /><Text style={{ color: C.muted, fontSize: 13 }}>Settings</Text></Pressable>
        </View>}
        <View style={{ flex: 1, minWidth: 0, maxWidth: 700, width: "100%", alignSelf: "center" }}>
          {tab !== "Comments" && <Header />}
          {screen}
        </View>
        {!compact && <View style={{ width: 250, borderLeftWidth: 1, borderColor: C.line, padding: 22, paddingTop: 35 }}>
          <View style={{ backgroundColor: C.surface, borderColor: C.line, borderWidth: 1, borderRadius: 18, padding: 17 }}>
            <Text style={{ color: C.purpleSoft, fontSize: 14, fontWeight: "900" }}>Welcome to JOINA</Text>
            <Text style={{ color: C.muted, fontSize: 11, lineHeight: 19, marginTop: 8 }}>A new social space is taking shape. Create a post to begin your feed.</Text>
            <Pressable onPress={() => go("Create")} style={{ backgroundColor: C.purple, borderRadius: 20, paddingVertical: 10, alignItems: "center", marginTop: 15 }}><Text style={{ color: C.white, fontSize: 11, fontWeight: "800" }}>Create a post</Text></Pressable>
          </View>
          <Text style={{ color: C.muted, fontSize: 10, lineHeight: 17, marginTop: 20 }}>JOINA is currently in its first interactive UI stage. Accounts, cloud storage and real-time services are not connected yet.</Text>
        </View>}
      </View>
      {compact && tab !== "Comments" && <View style={{ height: 65, backgroundColor: "#120D19", borderTopWidth: 1, borderTopColor: C.line, flexDirection: "row", justifyContent: "space-around", alignItems: "center", paddingBottom: 3 }}>
        {nav.map(item => <Pressable key={item.label} accessibilityRole="button" accessibilityLabel={item.label} onPress={() => go(item.label)} style={{ alignItems: "center", justifyContent: "center", minWidth: 48, gap: 3 }}>
          <View style={{ width: 37, height: 31, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: tab === item.label ? "#352047" : "transparent" }}><Ionicons name={item.icon} size={item.label === "Create" ? 25 : 21} color={tab === item.label ? C.purpleSoft : C.muted} /></View>
          <Text style={{ color: tab === item.label ? C.purpleSoft : C.muted, fontSize: 9, fontWeight: tab === item.label ? "800" : "500" }}>{item.label}</Text>
        </Pressable>)}
      </View>}
    </SafeAreaView>
  );
}

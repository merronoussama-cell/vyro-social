import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import { View, Text, ScrollView, Pressable, TextInput, Share, useWindowDimensions, KeyboardAvoidingView, Platform, Image } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { VideoView, useVideoPlayer } from "expo-video";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

type Tab = "Home" | "Explore" | "Create" | "Inbox" | "Activity" | "Profile" | "Settings" | "Comments";
type Post = { id: string; userId: string; authorName: string; authorUsername: string; caption: string; createdAt: string; likes: number; liked: boolean; saved: boolean; comments: string[]; mediaUrl: string | null; mediaType: "image" | "video" | null };

const C = {
  bg: "#000000", surface: "#080808", surface2: "#111111", line: "#292929",
  purple: "#FFFFFF", purpleSoft: "#FFFFFF", text: "#FFFFFF", muted: "#D0D0D0",
  danger: "#FFFFFF", white: "#FFFFFF"
};

const nav: { label: Tab; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: "Home", icon: "home-outline" },
  { label: "Explore", icon: "compass-outline" },
  { label: "Create", icon: "add-circle-outline" },
  { label: "Inbox", icon: "chatbubble-ellipses-outline" },
  { label: "Profile", icon: "person-circle-outline" }
];

function PostVideo({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, player => { player.loop = false; });
  return <VideoView player={player} style={{ width: "100%", height: 360, backgroundColor: "#050505" }} nativeControls contentFit="contain" />;
}

export default function Home() {
  const { width } = useWindowDimensions();
  const compact = width < 760;
  const [tab, setTab] = useState<Tab>("Home");
  const [posts, setPosts] = useState<Post[]>([]);
  const [caption, setCaption] = useState("");
  const [selectedMedia, setSelectedMedia] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [mediaBusy, setMediaBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [commentText, setCommentText] = useState("");
  const [activePost, setActivePost] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("Your name");
  const [handle, setHandle] = useState("yourhandle");
  const [editingProfile, setEditingProfile] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signup");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [fullNameInput, setFullNameInput] = useState("");
  const [usernameInput, setUsernameInput] = useState("");

  useEffect(() => {
    let mounted = true;
    const loadUserData = async (currentUser: any) => {
      if (!currentUser) {
        if (mounted) { setUser(null); setPosts([]); setAuthReady(true); }
        return;
      }
      if (mounted) setUser(currentUser);
      const [profileResult, postsResult] = await Promise.all([
        supabase.from("profiles").select("username,full_name,bio").eq("id", currentUser.id).maybeSingle(),
        supabase.from("posts").select("id,user_id,caption,created_at,media_url,media_type").order("created_at", { ascending: false }).limit(100)
      ]);
      if (!mounted) return;
      const profile = profileResult.data;
      if (profile) {
        setDisplayName(profile.full_name || currentUser.email?.split("@")[0] || "JOINA user");
        setHandle(profile.username || "user");
      } else setDisplayName(currentUser.email?.split("@")[0] || "JOINA user");
      if (!postsResult.error && postsResult.data) {
        const rows = postsResult.data as any[];
        const ids = rows.map((row: any) => row.id);
        const authorIds = [...new Set(rows.map((row: any) => row.user_id))];
        const [likesResult, commentsResult, savedResult, authorsResult] = ids.length ? await Promise.all([
          supabase.from("post_likes").select("post_id,user_id").in("post_id", ids),
          supabase.from("comments").select("post_id,content,user_id,created_at").in("post_id", ids).order("created_at", { ascending: true }),
          supabase.from("saved_posts").select("post_id").eq("user_id", currentUser.id).in("post_id", ids),
          supabase.from("profiles").select("id,username,full_name").in("id", authorIds)
        ]) : [{data:[]},{data:[]},{data:[]},{data:[]}];
        if (!mounted) return;
        const authors = new Map((authorsResult.data || []).map((a: any) => [a.id, a]));
        const likes = likesResult.data || [];
        const comments = commentsResult.data || [];
        const savedIds = new Set((savedResult.data || []).map((x: any) => x.post_id));
        setPosts(rows.map((row: any) => {
          const author: any = authors.get(row.user_id) || {};
          const postLikes = likes.filter((x: any) => x.post_id === row.id);
          return {
            id: row.id, userId: row.user_id,
            authorName: author.full_name || "JOINA user",
            authorUsername: author.username || "user",
            caption: row.caption || "",
            createdAt: new Date(row.created_at).toLocaleString(),
            likes: postLikes.length,
            liked: postLikes.some((x: any) => x.user_id === currentUser.id),
            saved: savedIds.has(row.id),
            comments: comments.filter((x: any) => x.post_id === row.id).map((x: any) => x.content),
            mediaUrl: row.media_url ?? null, mediaType: row.media_type ?? null
          };
        }));
      } else if (postsResult.error) setAuthMessage(postsResult.error.message);
      setAuthReady(true);
    };
    supabase.auth.getSession().then(({ data }) => loadUserData(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => loadUserData(session?.user ?? null));
    return () => { mounted = false; listener.subscription.unsubscribe(); };
  }, []);

  const submitAuth = async () => {
    setAuthBusy(true);
    setAuthMessage("");
    try {
      if (authMode === "signup") {
        const cleanUsername = usernameInput.trim().toLowerCase();
        if (!/^[a-z0-9_.]{3,30}$/.test(cleanUsername)) throw new Error("Username must be 3–30 characters and use letters, numbers, _ or .");
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: { data: { username: cleanUsername, full_name: fullNameInput.trim() } }
        });
        if (error) throw error;
        if (!data.session) setAuthMessage("Check your email to confirm your account, then sign in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: authEmail.trim(), password: authPassword });
        if (error) throw error;
      }
    } catch (error: any) {
      setAuthMessage(error?.message || "Could not complete authentication.");
    } finally { setAuthBusy(false); }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) setAuthMessage(error.message);
  };

  const visiblePosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(p => p.caption.toLowerCase().includes(q));
  }, [posts, search]);

  const selectedPost = posts.find(p => p.id === activePost);

  if (!authReady || !user) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#000000", justifyContent: "center", padding: 25 }}>
        <StatusBar style="light" />
        <View style={{ width: "100%", maxWidth: 420, alignSelf: "center" }}>
          <Text style={{ color: "#FFFFFF", fontSize: 34, fontWeight: "900", letterSpacing: 4, textAlign: "center" }}>JOINA</Text>
          <Text style={{ color: "#BBBBBB", fontSize: 13, textAlign: "center", marginTop: 8, marginBottom: 34 }}>Where people connect.</Text>
          <Text style={{ color: "#FFFFFF", fontSize: 24, fontWeight: "900", marginBottom: 8 }}>{authMode === "signup" ? "Create your account" : "Welcome back"}</Text>
          <Text style={{ color: "#AAAAAA", fontSize: 12, marginBottom: 20 }}>{authMode === "signup" ? "Join JOINA and create your profile." : "Sign in to continue to JOINA."}</Text>
          {authMode === "signup" ? <>
            <TextInput value={fullNameInput} onChangeText={setFullNameInput} placeholder="Full name" placeholderTextColor="#777777" style={{ color: "#FFFFFF", borderWidth: 1, borderColor: "#444444", borderRadius: 10, padding: 14, marginBottom: 10 }} />
            <TextInput value={usernameInput} onChangeText={setUsernameInput} autoCapitalize="none" placeholder="Username" placeholderTextColor="#777777" style={{ color: "#FFFFFF", borderWidth: 1, borderColor: "#444444", borderRadius: 10, padding: 14, marginBottom: 10 }} />
          </> : null}
          <TextInput value={authEmail} onChangeText={setAuthEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Email address" placeholderTextColor="#777777" style={{ color: "#FFFFFF", borderWidth: 1, borderColor: "#444444", borderRadius: 10, padding: 14, marginBottom: 10 }} />
          <TextInput value={authPassword} onChangeText={setAuthPassword} secureTextEntry placeholder="Password (at least 6 characters)" placeholderTextColor="#777777" style={{ color: "#FFFFFF", borderWidth: 1, borderColor: "#444444", borderRadius: 10, padding: 14, marginBottom: 14 }} />
          <Pressable disabled={authBusy || !authEmail.trim() || authPassword.length < 6} onPress={submitAuth} style={{ backgroundColor: "#FFFFFF", borderRadius: 10, padding: 15, alignItems: "center", opacity: authBusy ? 0.6 : 1 }}>
            <Text style={{ color: "#000000", fontWeight: "900" }}>{authBusy ? "Please wait..." : authMode === "signup" ? "Create account" : "Sign in"}</Text>
          </Pressable>
          {!!authMessage && <Text style={{ color: "#FFFFFF", fontSize: 12, lineHeight: 19, marginTop: 14, textAlign: "center" }}>{authMessage}</Text>}
          <Pressable onPress={() => { setAuthMode(authMode === "signup" ? "signin" : "signup"); setAuthMessage(""); }} style={{ padding: 16, alignItems: "center" }}>
            <Text style={{ color: "#FFFFFF", fontSize: 12 }}>{authMode === "signup" ? "Already have an account? Sign in" : "New to JOINA? Create an account"}</Text>
          </Pressable>
          {!authReady && <Text style={{ color: "#AAAAAA", textAlign: "center", marginTop: 10 }}>Connecting securely...</Text>}
        </View>
      </SafeAreaView>
    );
  }



  const go = (next: Tab) => {
    setTab(next);
    if (next !== "Comments") setActivePost(null);
  };

  const pickMedia = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setAuthMessage("Allow JOINA to access photos and videos to attach media to a post.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images", "videos"],
        allowsMultipleSelection: false,
        quality: 0.85,
        videoMaxDuration: 180
      });
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const mime = asset.mimeType || "";
        const isVideo = asset.type === "video" || mime.startsWith("video/");
        const allowed = isVideo
          ? ["video/mp4", "video/quicktime", "video/webm"].includes(mime)
          : ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(mime);
        if (mime && !allowed) {
          setAuthMessage("Choose a JPG, PNG, WEBP, GIF, MP4, MOV or WEBM file.");
          return;
        }
        if (asset.fileSize && asset.fileSize > 100 * 1024 * 1024) {
          setAuthMessage("The selected file is larger than the 100 MB limit.");
          return;
        }
        setSelectedMedia(asset);
        setAuthMessage("");
      }
    } catch (error: any) {
      setAuthMessage(error?.message || "Could not open your media library.");
    }
  };

  const publish = async () => {
    const value = caption.trim();
    if ((!value && !selectedMedia) || !user || mediaBusy) return;
    setMediaBusy(true);
    setAuthMessage("");
    let uploadedPath: string | null = null;
    try {
      let mediaUrl: string | null = null;
      let mediaType: "image" | "video" | null = null;
      if (selectedMedia) {
        const asset = selectedMedia;
        const mime = asset.mimeType || (asset.type === "video" ? "video/mp4" : "image/jpeg");
        const extension = (asset.fileName?.split(".").pop() || mime.split("/")[1] || "jpg").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
        const filePath = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${extension}`;
        const response = await fetch(asset.uri);
        if (!response.ok) throw new Error("Could not read the selected media file.");
        const fileData = await response.arrayBuffer();
        const { error: uploadError } = await supabase.storage.from("post-media").upload(filePath, fileData, {
          contentType: mime,
          cacheControl: "3600",
          upsert: false
        });
        if (uploadError) throw uploadError;
        uploadedPath = filePath;
        const { data: publicData } = supabase.storage.from("post-media").getPublicUrl(filePath);
        mediaUrl = publicData.publicUrl;
        mediaType = mime.startsWith("video/") ? "video" : "image";
      }
      const { data, error } = await supabase.from("posts").insert({
        user_id: user.id,
        caption: value,
        media_url: mediaUrl,
        media_type: mediaType
      }).select("id,caption,created_at,media_url,media_type").single();
      if (error) throw error;
      const post: Post = {
        id: data.id,
        userId: user.id,
        authorName: displayName,
        authorUsername: handle,
        caption: data.caption,
        createdAt: new Date(data.created_at).toLocaleString(),
        likes: 0,
        liked: false,
        saved: false,
        comments: [],
        mediaUrl: data.media_url ?? null,
        mediaType: data.media_type ?? null
      };
      setPosts(current => [post, ...current]);
      setCaption("");
      setSelectedMedia(null);
      setTab("Home");
    } catch (error: any) {
      if (uploadedPath) await supabase.storage.from("post-media").remove([uploadedPath]);
      setAuthMessage(error?.message || "Could not publish this post.");
    } finally {
      setMediaBusy(false);
    }
  };

  const toggleLike = async (id: string) => {
    const post = posts.find(p => p.id === id);
    if (!post || !user) return;
    const result = post.liked
      ? await supabase.from("post_likes").delete().eq("post_id", id).eq("user_id", user.id)
      : await supabase.from("post_likes").insert({ post_id: id, user_id: user.id });
    if (result.error) { setAuthMessage(result.error.message); return; }
    setPosts(current => current.map(p => p.id === id ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p));
  };

  const toggleSave = async (id: string) => {
    const post = posts.find(p => p.id === id);
    if (!post || !user) return;
    const result = post.saved
      ? await supabase.from("saved_posts").delete().eq("post_id", id).eq("user_id", user.id)
      : await supabase.from("saved_posts").insert({ post_id: id, user_id: user.id });
    if (result.error) { setAuthMessage(result.error.message); return; }
    setPosts(current => current.map(p => p.id === id ? { ...p, saved: !p.saved } : p));
  };

  const addComment = async () => {
    if (!activePost || !commentText.trim() || !user) return;
    const result = await supabase.from("comments").insert({ post_id: activePost, user_id: user.id, content: commentText.trim() });
    if (result.error) { setAuthMessage(result.error.message); return; }
    setPosts(current => current.map(p => p.id === activePost ? { ...p, comments: [...p.comments, commentText.trim()] } : p));
    setCommentText("");
  };

  const sharePost = async (post: Post) => {
    const message = [post.caption, post.mediaUrl].filter(Boolean).join("\n\n");
    try { await Share.share({ message: message || "A post on JOINA" }); } catch (error: any) { setAuthMessage(error?.message || "Could not open sharing options."); }
  };

  const IconButton = ({ icon, onPress, label }: { icon: keyof typeof Ionicons.glyphMap; onPress: () => void; label: string }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={10} style={{ padding: 7 }}>
      <Ionicons name={icon} size={21} color={C.text} />
    </Pressable>
  );

  const Header = () => (
    <View style={{ height: 68, paddingHorizontal: compact ? 18 : 25, borderBottomWidth: 1, borderBottomColor: C.line, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <Pressable onPress={() => go("Home")} accessibilityRole="button" accessibilityLabel="JOINA home">
        <Text style={{ color: C.text, fontSize: compact ? 25 : 23, fontWeight: "900", letterSpacing: 2.5 }}>JOINA<Text style={{ color: C.white }}>.</Text></Text>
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
      <View style={{ width: 76, height: 76, borderRadius: 25, backgroundColor: "#111111", borderWidth: 1, borderColor: "#3A3A3A", alignItems: "center", justifyContent: "center", marginBottom: 19 }}>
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
        <View style={{ width: 39, height: 39, borderRadius: 20, backgroundColor: "#151515", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#444444" }}>
          <Text style={{ color: C.white, fontWeight: "900", fontSize: 16 }}>{displayName.slice(0, 1).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={{ color: C.text, fontSize: 13, fontWeight: "800" }}>{post.authorName}</Text>
          <Text style={{ color: C.muted, fontSize: 10, marginTop: 3 }}>@{post.authorUsername} · {post.createdAt}</Text>
        </View>
        <IconButton icon="ellipsis-horizontal" label="Post options" onPress={() => go("Settings")} />
      </View>
      {post.mediaUrl && post.mediaType === "image" && <Image source={{ uri: post.mediaUrl }} resizeMode="cover" style={{ width: "100%", height: 360, backgroundColor: "#080808" }} />}
      {post.mediaUrl && post.mediaType === "video" && <PostVideo uri={post.mediaUrl} />}
      {!!post.caption && <View style={{ paddingHorizontal: 16, paddingTop: 13, paddingBottom: 15 }}>
        <Text style={{ color: C.text, fontSize: 14, lineHeight: 23 }}>{post.caption}</Text>
      </View>}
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
    <ScrollView style={{ flex: 1, minHeight: 0 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, padding: compact ? 14 : 22, paddingBottom: 100 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <View><Text style={{ color: C.text, fontSize: 21, fontWeight: "900" }}>Your feed</Text><Text style={{ color: C.muted, fontSize: 11, marginTop: 4 }}>A place for your moments.</Text></View>
        <Pressable onPress={() => go("Create")} style={{ flexDirection: "row", alignItems: "center", gap: 7, backgroundColor: "#171717", borderWidth: 1, borderColor: "#444444", paddingHorizontal: 13, paddingVertical: 9, borderRadius: 22 }}>
          <Ionicons name="add" size={17} color={C.purpleSoft} /><Text style={{ color: C.white, fontSize: 11, fontWeight: "800" }}>Create</Text>
        </Pressable>
      </View>
      <View style={{ backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 17, padding: 14, marginBottom: 18 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View style={{ width: 38, height: 38, borderRadius: 20, backgroundColor: "#151515", alignItems: "center", justifyContent: "center" }}><Ionicons name="person" size={18} color={C.purpleSoft} /></View>
          <Pressable onPress={() => go("Create")} style={{ flex: 1, backgroundColor: C.surface2, borderRadius: 22, paddingHorizontal: 14, paddingVertical: 11 }}><Text style={{ color: C.muted, fontSize: 12 }}>Share something with JOINA...</Text></Pressable>
          <IconButton icon="image-outline" label="Create a post" onPress={() => go("Create")} />
        </View>
      </View>
      {posts.length ? posts.map(post => <PostCard key={post.id} post={post} />) : <EmptyState icon="planet-outline" title="Your feed starts here" body="There are no posts yet. Create the first moment and it will appear here. No sample accounts or invented activity are shown." action={() => go("Create")} actionLabel="Create your first post" />}
      <Text style={{ color: C.muted, fontSize: 10, textAlign: "center", marginTop: 8 }}>Your posts and media are saved to your JOINA account.</Text>
    </ScrollView>
  );

  const ExploreScreen = () => (
    <ScrollView style={{ flex: 1, minHeight: 0 }} contentContainerStyle={{ flexGrow: 1, padding: compact ? 16 : 24, paddingBottom: 100 }}>
      <Text style={{ color: C.text, fontSize: 22, fontWeight: "900" }}>Explore</Text>
      <Text style={{ color: C.muted, fontSize: 12, marginTop: 5, marginBottom: 19 }}>Find moments and people across JOINA.</Text>
      <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 15, paddingHorizontal: 14, height: 50 }}>
        <Ionicons name="search" size={19} color={C.muted} />
        <TextInput value={search} onChangeText={setSearch} placeholder="Search posts..." placeholderTextColor={C.muted} style={{ flex: 1, color: C.text, marginLeft: 10, fontSize: 13 }} />
        {search.length > 0 && <IconButton icon="close-circle" label="Clear search" onPress={() => setSearch("")} />}
      </View>
      <Text style={{ color: C.muted, fontSize: 11, marginTop: 19, marginBottom: 10 }}>{search ? "Matching posts from this session" : "Posts from this session"}</Text>
      {visiblePosts.length ? visiblePosts.map(post => <PostCard key={post.id} post={post} />) : <EmptyState icon="search-outline" title={search ? "No results" : "Nothing to explore yet"} body={search ? "No session posts match this search." : "When posts are available, they will appear here. Public discovery will be connected to the database later."} />}
    </ScrollView>
  );

  const CreateScreen = () => (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1, minHeight: 0 }} keyboardShouldPersistTaps="always" contentContainerStyle={{ flexGrow: 1, padding: compact ? 17 : 25, paddingBottom: 110 }}>
        <Text style={{ color: C.text, fontSize: 22, fontWeight: "900" }}>Create a post</Text>
        <Text style={{ color: C.muted, fontSize: 12, marginTop: 5 }}>Share a thought with your community.</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 11, marginTop: 25, marginBottom: 15 }}>
          <View style={{ width: 43, height: 43, borderRadius: 22, backgroundColor: "#151515", alignItems: "center", justifyContent: "center" }}><Ionicons name="person" size={19} color={C.purpleSoft} /></View>
          <View><Text style={{ color: C.text, fontSize: 13, fontWeight: "800" }}>{displayName}</Text><Text style={{ color: C.muted, fontSize: 10 }}>@{handle}</Text></View>
        </View>
        <TextInput value={caption} onChangeText={setCaption} multiline textAlignVertical="top" placeholder="What's happening in your world?" placeholderTextColor={C.muted} style={{ minHeight: 190, color: C.text, backgroundColor: C.surface, borderColor: C.line, borderWidth: 1, borderRadius: 17, padding: 16, fontSize: 14, lineHeight: 23 }} />
        <View style={{ flexDirection: "row", gap: 10, marginTop: 15 }}>
          <Pressable onPress={pickMedia} disabled={mediaBusy} style={{ flex: 1, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingVertical: 14, alignItems: "center", backgroundColor: C.surface }}>
            <Ionicons name="image-outline" size={22} color={C.text} />
            <Text style={{ color: C.text, fontSize: 11, fontWeight: "800", marginTop: 5 }}>Photo or video</Text>
          </Pressable>
          <View style={{ flex: 1, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 12, justifyContent: "center" }}>
            <Text style={{ color: C.muted, fontSize: 10, lineHeight: 16 }}>JPG, PNG, WEBP, GIF, MP4, MOV or WEBM</Text>
            <Text style={{ color: C.muted, fontSize: 10, marginTop: 4 }}>Maximum size: 100 MB</Text>
          </View>
        </View>
        {selectedMedia && <View style={{ marginTop: 14, borderWidth: 1, borderColor: C.line, borderRadius: 13, overflow: "hidden" }}>
          {selectedMedia.type === "video" ? <View style={{ height: 130, alignItems: "center", justifyContent: "center", backgroundColor: C.surface2 }}><Ionicons name="videocam" size={38} color={C.text} /><Text style={{ color: C.text, fontSize: 11, marginTop: 7 }}>Video selected</Text></View> : <Image source={{ uri: selectedMedia.uri }} resizeMode="cover" style={{ width: "100%", height: 190 }} />}
          <Pressable onPress={() => setSelectedMedia(null)} style={{ padding: 11, alignItems: "center" }}><Text style={{ color: C.text, fontSize: 11, fontWeight: "800" }}>Remove attachment</Text></Pressable>
        </View>}
        {!!authMessage && <Text style={{ color: C.text, fontSize: 11, lineHeight: 18, marginTop: 12 }}>{authMessage}</Text>}
        <Pressable disabled={(!caption.trim() && !selectedMedia) || mediaBusy} onPress={publish} style={{ backgroundColor: (!caption.trim() && !selectedMedia) || mediaBusy ? "#333333" : C.purple, borderRadius: 25, paddingVertical: 14, alignItems: "center", marginTop: 17 }}>
          <Text style={{ color: (!caption.trim() && !selectedMedia) || mediaBusy ? "#AAAAAA" : "#000000", fontSize: 13, fontWeight: "900" }}>{mediaBusy ? "Uploading and publishing..." : "Publish post"}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  const ProfileScreen = () => (
    <ScrollView style={{ flex: 1, minHeight: 0 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}>
      <View style={{ paddingHorizontal: compact ? 16 : 25, paddingTop: 17 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
          <Text style={{ color: C.text, fontSize: 20, fontWeight: "900" }}>@{handle}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 13 }}>
            <IconButton icon="add-circle-outline" label="Create post" onPress={() => go("Create")} />
            <IconButton icon="menu-outline" label="Settings and menu" onPress={() => go("Settings")} />
          </View>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: compact ? 17 : 28 }}>
          <View style={{ width: compact ? 88 : 108, height: compact ? 88 : 108, borderRadius: 60, borderWidth: 1.5, borderColor: "#FFFFFF", backgroundColor: "#101010", alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="person" size={compact ? 42 : 50} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1, flexDirection: "row", justifyContent: "space-around" }}>
            <View style={{ alignItems: "center" }}><Text style={{ color: C.text, fontWeight: "900", fontSize: 17 }}>{posts.length}</Text><Text style={{ color: C.muted, fontSize: 11, marginTop: 4 }}>posts</Text></View>
            <View style={{ alignItems: "center" }}><Text style={{ color: C.text, fontWeight: "900", fontSize: 17 }}>—</Text><Text style={{ color: C.muted, fontSize: 11, marginTop: 4 }}>followers</Text></View>
            <View style={{ alignItems: "center" }}><Text style={{ color: C.text, fontWeight: "900", fontSize: 17 }}>—</Text><Text style={{ color: C.muted, fontSize: 11, marginTop: 4 }}>following</Text></View>
          </View>
        </View>

        <View style={{ marginTop: 16 }}>
          <Text style={{ color: C.text, fontSize: 14, fontWeight: "900" }}>{displayName}</Text>
          <Text style={{ color: C.muted, fontSize: 12, lineHeight: 19, marginTop: 5 }}>Welcome to my JOINA profile.</Text>
        </View>

        <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
          <Pressable onPress={() => setEditingProfile(v => !v)} style={{ flex: 1, backgroundColor: "#FFFFFF", borderRadius: 8, paddingVertical: 10, alignItems: "center" }}>
            <Text style={{ color: "#000000", fontSize: 12, fontWeight: "900" }}>{editingProfile ? "Close editor" : "Edit profile"}</Text>
          </Pressable>
          <Pressable onPress={() => Share.share({ message: "Find me on JOINA: @" + handle })} style={{ flex: 1, backgroundColor: "#171717", borderWidth: 1, borderColor: "#444444", borderRadius: 8, paddingVertical: 10, alignItems: "center" }}>
            <Text style={{ color: C.text, fontSize: 12, fontWeight: "800" }}>Share profile</Text>
          </Pressable>
          <Pressable onPress={() => go("Settings")} style={{ width: 42, backgroundColor: "#171717", borderWidth: 1, borderColor: "#444444", borderRadius: 8, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="person-add-outline" size={18} color={C.text} />
          </Pressable>
        </View>

        {editingProfile && <View style={{ marginTop: 15, backgroundColor: C.surface, borderColor: C.line, borderWidth: 1, borderRadius: 12, padding: 13, gap: 10 }}>
          <Text style={{ color: C.text, fontWeight: "800", fontSize: 13 }}>Edit profile</Text>
          <TextInput value={displayName} onChangeText={setDisplayName} placeholder="Name" placeholderTextColor={C.muted} style={{ color: C.text, backgroundColor: C.surface2, padding: 12, borderRadius: 8 }} />
          <TextInput value={handle} onChangeText={setHandle} placeholder="Username" placeholderTextColor={C.muted} autoCapitalize="none" style={{ color: C.text, backgroundColor: C.surface2, padding: 12, borderRadius: 8 }} />
          <Pressable onPress={async () => {
            const cleanUsername = handle.trim().toLowerCase();
            if (!/^[a-z0-9_.]{3,30}$/.test(cleanUsername)) { setAuthMessage("Username must be 3–30 characters using letters, numbers, _ or ."); return; }
            const { data, error } = await supabase.from("profiles").update({ full_name: displayName.trim(), username: cleanUsername, updated_at: new Date().toISOString() }).eq("id", user.id).select("id,full_name,username").single();
            if (error) setAuthMessage(error.message); else if (!data) setAuthMessage("Profile update was not saved. Please try again."); else { setHandle(data.username); setDisplayName(data.full_name); setAuthMessage("Profile updated successfully."); setEditingProfile(false); }
          }} style={{ backgroundColor: "#FFFFFF", borderRadius: 8, padding: 11, alignItems: "center" }}>
            <Text style={{ color: "#000000", fontWeight: "900", fontSize: 12 }}>Save profile</Text>
          </Pressable>
        </View>}

        <View style={{ flexDirection: "row", justifyContent: "flex-start", marginTop: 25, marginBottom: 18 }}>
          <View style={{ alignItems: "center", width: 67, gap: 6 }}>
            <View style={{ width: 58, height: 58, borderRadius: 30, borderWidth: 1, borderColor: "#555555", alignItems: "center", justifyContent: "center", backgroundColor: "#101010" }}>
              <Ionicons name="add" size={25} color={C.text} />
            </View>
            <Text style={{ color: C.muted, fontSize: 10 }}>New</Text>
          </View>
        </View>
      </View>

      <View style={{ flexDirection: "row", borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.line, height: 49 }}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", borderBottomWidth: 2, borderBottomColor: C.text }}>
          <Ionicons name="grid-outline" size={21} color={C.text} />
        </View>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><Ionicons name="play-circle-outline" size={22} color={C.muted} /></View>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><Ionicons name="person-outline" size={21} color={C.muted} /></View>
      </View>

      {posts.length ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", paddingTop: 2 }}>
          {posts.map(post => (
            <Pressable key={post.id} onPress={() => { setActivePost(post.id); go("Comments"); }} style={{ width: "33.3333%", aspectRatio: 1, padding: 2 }}>
              <View style={{ flex: 1, backgroundColor: "#111111", borderWidth: 1, borderColor: "#292929", padding: post.mediaUrl ? 0 : 8, justifyContent: "center" }}>
                {post.mediaUrl && post.mediaType === "image" ? <Image source={{ uri: post.mediaUrl }} resizeMode="cover" style={{ width: "100%", height: "100%" }} /> : post.mediaUrl && post.mediaType === "video" ? <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><Ionicons name="play-circle" size={28} color={C.text} /></View> : <Text numberOfLines={5} style={{ color: C.text, fontSize: 11, lineHeight: 16 }}>{post.caption}</Text>}
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 7 }}>
                  <Ionicons name="heart" size={11} color={C.text} /><Text style={{ color: C.muted, fontSize: 9 }}>{post.likes}</Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={{ alignItems: "center", paddingHorizontal: 28, paddingTop: 48, paddingBottom: 45 }}>
          <View style={{ width: 65, height: 65, borderRadius: 34, borderWidth: 1.5, borderColor: "#FFFFFF", alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="camera-outline" size={29} color={C.text} />
          </View>
          <Text style={{ color: C.text, fontSize: 20, fontWeight: "900", marginTop: 16 }}>Share your first post</Text>
          <Text style={{ color: C.muted, fontSize: 12, textAlign: "center", marginTop: 7, lineHeight: 19 }}>When you share photos, videos or moments, they will appear on your profile.</Text>
          <Pressable onPress={() => go("Create")} style={{ marginTop: 17, paddingHorizontal: 19, paddingVertical: 10 }}>
            <Text style={{ color: C.text, fontSize: 12, fontWeight: "900", textDecorationLine: "underline" }}>Create your first post</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );

  const CommentsScreen = () => (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 17, borderBottomWidth: 1, borderColor: C.line, flexDirection: "row", alignItems: "center", gap: 12 }}>
        <IconButton icon="arrow-back" label="Back" onPress={() => go("Home")} />
        <Text style={{ color: C.text, fontSize: 17, fontWeight: "900", flex: 1 }}>Post</Text>
        {selectedPost && <IconButton icon="paper-plane-outline" label="Share post" onPress={() => sharePost(selectedPost)} />}
      </View>
      <ScrollView style={{ flex: 1, minHeight: 0 }} keyboardShouldPersistTaps="always" contentContainerStyle={{ flexGrow: 1, padding: 17, paddingBottom: 20 }}>
        {selectedPost ? <>
          {selectedPost.mediaUrl && selectedPost.mediaType === "image" && <Image source={{ uri: selectedPost.mediaUrl }} resizeMode="contain" style={{ width: "100%", height: 330, backgroundColor: "#080808", borderRadius: 12, marginBottom: 14 }} />}
          {selectedPost.mediaUrl && selectedPost.mediaType === "video" && <PostVideo uri={selectedPost.mediaUrl} />}
          {!!selectedPost.caption && <Text style={{ color: C.text, fontSize: 13, lineHeight: 22, marginBottom: 17 }}>{selectedPost.caption}</Text>}
          <Pressable onPress={() => sharePost(selectedPost)} style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 12, marginBottom: 18 }}>
            <Ionicons name="paper-plane-outline" size={18} color={C.text} />
            <Text style={{ color: C.text, fontSize: 12, fontWeight: "800" }}>Share post</Text>
          </Pressable>
          <Text style={{ color: C.text, fontSize: 15, fontWeight: "900", marginBottom: 12 }}>Comments</Text>
          {selectedPost.comments.length ? selectedPost.comments.map((comment, i) => <View key={String(i)} style={{ backgroundColor: C.surface, borderRadius: 12, padding: 13, marginBottom: 9 }}><Text style={{ color: C.text, fontSize: 12 }}>{comment}</Text></View>) : <EmptyState icon="chatbubble-ellipses-outline" title="No comments yet" body="Start the conversation." />}
        </> : <EmptyState icon="chatbubble-outline" title="Post not found" body="Return to your feed and select a post." />}
      </ScrollView>
      {selectedPost && <View style={{ flexDirection: "row", alignItems: "center", padding: 12, borderTopWidth: 1, borderColor: C.line, gap: 9 }}>
        <TextInput value={commentText} onChangeText={setCommentText} placeholder="Write a comment..." placeholderTextColor={C.muted} style={{ flex: 1, backgroundColor: C.surface, color: C.text, borderRadius: 22, paddingHorizontal: 15, paddingVertical: 11 }} />
        <Pressable onPress={addComment} disabled={!commentText.trim()} style={{ backgroundColor: commentText.trim() ? C.purple : C.surface2, borderRadius: 20, padding: 11 }}><Ionicons name="send" size={17} color={C.white} /></Pressable>
      </View>}
    </View>
  );

  const SimpleScreen = ({ title, icon, body, action, actionLabel }: { title: string; icon: keyof typeof Ionicons.glyphMap; body: string; action?: () => void; actionLabel?: string }) => (
    <ScrollView style={{ flex: 1, minHeight: 0 }} contentContainerStyle={{ flexGrow: 1, padding: compact ? 17 : 25 }}>
      <Text style={{ color: C.text, fontSize: 22, fontWeight: "900" }}>{title}</Text>
      <EmptyState icon={icon} title={title === "Inbox" ? "Your messages will live here" : title === "Activity" ? "You're all caught up" : "Not connected yet"} body={body} action={action} actionLabel={actionLabel} />
    </ScrollView>
  );

  const SettingsScreen = () => (
    <ScrollView style={{ flex: 1, minHeight: 0 }} contentContainerStyle={{ flexGrow: 1, padding: 20 }}>
      <Text style={{ color: C.text, fontSize: 22, fontWeight: "900", marginBottom: 18 }}>Settings</Text>
      <Pressable onPress={signOut} style={{ padding: 15, borderWidth: 1, borderColor: "#555555", borderRadius: 12, marginBottom: 16, alignItems: "center" }}><Text style={{ color: "#FFFFFF", fontWeight: "800" }}>Sign out</Text></Pressable>
      {[{ title: "Account", detail: "Account creation and sign-in are not connected yet.", icon: "person-outline" as const }, { title: "Privacy", detail: "Privacy controls will be available after accounts are connected.", icon: "lock-closed-outline" as const }, { title: "Notifications", detail: "No notifications are connected.", icon: "notifications-outline" as const }, { title: "About JOINA", detail: "A place where people connect.", icon: "information-circle-outline" as const }].map(item => <View key={item.title} style={{ flexDirection: "row", alignItems: "center", padding: 15, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 14, marginBottom: 10, gap: 12 }}><Ionicons name={item.icon} size={21} color={C.purpleSoft} /><View style={{ flex: 1 }}><Text style={{ color: C.text, fontSize: 13, fontWeight: "800" }}>{item.title}</Text><Text style={{ color: C.muted, fontSize: 10, marginTop: 4, lineHeight: 16 }}>{item.detail}</Text></View></View>)}
      <Pressable onPress={() => go("Profile")} style={{ padding: 13, alignItems: "center" }}><Text style={{ color: C.whiteSoft, fontSize: 12, fontWeight: "800" }}>Back to profile</Text></Pressable>
    </ScrollView>
  );

  const screen = tab === "Home" ? <HomeScreen /> : tab === "Explore" ? <ExploreScreen /> : tab === "Create" ? <CreateScreen /> : tab === "Profile" ? <ProfileScreen /> : tab === "Comments" ? <CommentsScreen /> : tab === "Settings" ? <SettingsScreen /> : tab === "Inbox" ? <SimpleScreen title="Inbox" icon="chatbubbles-outline" body="Messaging will be connected after user accounts and the database are added. No sample conversations are displayed." /> : <SimpleScreen title="Activity" icon="notifications-outline" body="There are no notifications yet. Activity will show real follows, likes and comments after the account system is connected." />;

  return (
    <SafeAreaView
      style={{
        flex: 1,
        height: Platform.OS === "web" ? "100vh" : "100%",
        minHeight: 0,
        overflow: "hidden",
        backgroundColor: C.bg
      }}
      edges={["top", "left", "right"]}
    >
      <StatusBar style="light" />
      <View style={{ flex: 1, minHeight: 0, flexDirection: "row", maxWidth: 1440, width: "100%", alignSelf: "center" }}>
        {!compact && <View style={{ width: 235, borderRightWidth: 1, borderColor: C.line, paddingHorizontal: 18, paddingTop: 28 }}>
          <Pressable onPress={() => go("Home")}><Text style={{ color: C.text, fontSize: 29, fontWeight: "900", letterSpacing: 3 }}>JOINA<Text style={{ color: C.white }}>.</Text></Text><Text style={{ color: C.muted, fontSize: 8, letterSpacing: 1.5, marginTop: 3 }}>WHERE PEOPLE CONNECT.</Text></Pressable>
          <View style={{ height: 38 }} />
          {nav.map(item => <Pressable key={item.label} onPress={() => go(item.label)} style={{ flexDirection: "row", alignItems: "center", gap: 14, padding: 13, borderRadius: 13, backgroundColor: tab === item.label ? "#29183A" : "transparent", marginBottom: 7 }}>
            <Ionicons name={item.icon} size={21} color={tab === item.label ? C.purpleSoft : C.muted} /><Text style={{ color: tab === item.label ? C.text : C.muted, fontSize: 13, fontWeight: tab === item.label ? "800" : "500" }}>{item.label}</Text>
          </Pressable>)}
          <Pressable onPress={() => go("Activity")} style={{ flexDirection: "row", alignItems: "center", gap: 14, padding: 13, borderRadius: 13, backgroundColor: tab === "Activity" ? "#29183A" : "transparent", marginTop: 2 }}><Ionicons name="heart-outline" size={21} color={tab === "Activity" ? C.purpleSoft : C.muted} /><Text style={{ color: tab === "Activity" ? C.text : C.muted, fontSize: 13 }}>Activity</Text></Pressable>
          <Pressable onPress={() => go("Settings")} style={{ position: "absolute", bottom: 22, left: 18, right: 18, flexDirection: "row", alignItems: "center", gap: 13, padding: 13 }}><Ionicons name="settings-outline" size={21} color={C.muted} /><Text style={{ color: C.muted, fontSize: 13 }}>Settings</Text></Pressable>
        </View>}
        <View style={{ flex: 1, minWidth: 0, minHeight: 0, maxWidth: 700, width: "100%", alignSelf: "center" }}>
          {tab !== "Comments" && <Header />}
          {screen}
        </View>
        {!compact && <View style={{ width: 250, borderLeftWidth: 1, borderColor: C.line, padding: 22, paddingTop: 35 }}>
          <View style={{ backgroundColor: C.surface, borderColor: C.line, borderWidth: 1, borderRadius: 18, padding: 17 }}>
            <Text style={{ color: C.whiteSoft, fontSize: 14, fontWeight: "900" }}>Welcome to JOINA</Text>
            <Text style={{ color: C.muted, fontSize: 11, lineHeight: 19, marginTop: 8 }}>A new social space is taking shape. Create a post to begin your feed.</Text>
            <Pressable onPress={() => go("Create")} style={{ backgroundColor: C.purple, borderRadius: 20, paddingVertical: 10, alignItems: "center", marginTop: 15 }}><Text style={{ color: C.white, fontSize: 11, fontWeight: "800" }}>Create a post</Text></Pressable>
          </View>
          <Text style={{ color: C.muted, fontSize: 10, lineHeight: 17, marginTop: 20 }}>JOINA is currently in its first interactive UI stage. Accounts, cloud storage and real-time services are not connected yet.</Text>
        </View>}
      </View>
      {compact && tab !== "Comments" && <View style={{ height: 65, backgroundColor: "#050505", borderTopWidth: 1, borderTopColor: C.line, flexDirection: "row", justifyContent: "space-around", alignItems: "center", paddingBottom: 3 }}>
        {nav.map(item => <Pressable key={item.label} accessibilityRole="button" accessibilityLabel={item.label} onPress={() => go(item.label)} style={{ alignItems: "center", justifyContent: "center", minWidth: 48, gap: 3 }}>
          <View style={{ width: 37, height: 31, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: tab === item.label ? "#352047" : "transparent" }}><Ionicons name={item.icon} size={item.label === "Create" ? 25 : 21} color={tab === item.label ? C.purpleSoft : C.muted} /></View>
          <Text style={{ color: tab === item.label ? C.purpleSoft : C.muted, fontSize: 9, fontWeight: tab === item.label ? "800" : "500" }}>{item.label}</Text>
        </Pressable>)}
      </View>}
    </SafeAreaView>
  );
}

import MainLayout from "@/layout/MainLayout";
import { useAuth } from "@/lib/AuthContext";
import axiosInstance from "@/lib/axiosinstance";
import { useEffect, useState } from "react";

export default function SocialPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState("text");
  const [message, setMessage] = useState("");
  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>({});
  const [friendId, setFriendId] = useState("");
  const [friendMsg, setFriendMsg] = useState("");

  const fetchPosts = async () => {
    try {
      const res = await axiosInstance.get("/social/getallposts");
      setPosts(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handlePost = async () => {
    if (!content && !mediaUrl) return setMessage("Write something to post!");
    try {
      const res = await axiosInstance.post("/social/create", {
        userid: user?._id,
        username: user?.name,
        content,
        mediaUrl,
        mediaType,
      });
      setMessage("Posted successfully!");
      setContent("");
      setMediaUrl("");
      fetchPosts();
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleLike = async (postId: string) => {
    try {
      await axiosInstance.post("/social/like", { postId, userId: user?._id });
      fetchPosts();
    } catch (error) {
      console.log(error);
    }
  };

  const handleComment = async (postId: string) => {
    try {
      await axiosInstance.post("/social/comment", {
        postId,
        userid: user?._id,
        username: user?.name,
        comment: commentInputs[postId],
      });
      setCommentInputs({ ...commentInputs, [postId]: "" });
      fetchPosts();
    } catch (error) {
      console.log(error);
    }
  };

  const handleShare = async (postId: string) => {
    try {
      await axiosInstance.post("/social/share", { postId });
      fetchPosts();
    } catch (error) {
      console.log(error);
    }
  };

  const handleAddFriend = async () => {
    try {
      const res = await axiosInstance.post("/social/addfriend", {
        userId: user?._id,
        friendId,
      });
      setFriendMsg(res.data.message);
      setFriendId("");
    } catch (err: any) {
      setFriendMsg(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto p-4">
        <h1 className="text-2xl font-bold mb-6">Social Space 🌐</h1>

        {/* Add Friend */}
        <div className="bg-white border rounded-lg p-4 mb-6">
          <h2 className="font-semibold mb-2">Add Friend</h2>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter Friend's User ID"
              value={friendId}
              onChange={(e) => setFriendId(e.target.value)}
              className="flex-1 border rounded p-2 text-sm"
            />
            <button
              onClick={handleAddFriend}
              className="bg-blue-600 text-white px-4 py-2 rounded text-sm"
            >
              Add
            </button>
          </div>
          {friendMsg && <p className="text-sm mt-2 text-green-600">{friendMsg}</p>}
        </div>

        {/* Create Post */}
        <div className="bg-white border rounded-lg p-4 mb-6">
          <h2 className="font-semibold mb-2">Create Post</h2>
          <textarea
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full border rounded p-2 text-sm mb-2"
            rows={3}
          />
          <div className="flex gap-2 mb-2">
            <select
              value={mediaType}
              onChange={(e) => setMediaType(e.target.value)}
              className="border rounded p-2 text-sm"
            >
              <option value="text">Text only</option>
              <option value="image">Image URL</option>
              <option value="video">Video URL</option>
            </select>
            {mediaType !== "text" && (
              <input
                type="text"
                placeholder={`Enter ${mediaType} URL`}
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                className="flex-1 border rounded p-2 text-sm"
              />
            )}
          </div>
          <button
            onClick={handlePost}
            className="bg-orange-500 text-white px-4 py-2 rounded text-sm w-full"
          >
            Post
          </button>
          {message && (
            <p className={`text-sm mt-2 ${message.includes("success") ? "text-green-600" : "text-red-600"}`}>
              {message}
            </p>
          )}
        </div>

        {/* Posts Feed */}
        <div className="space-y-4">
          {posts.map((post: any) => (
            <div key={post._id} className="bg-white border rounded-lg p-4">
              <div className="flex items-center mb-2">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white text-sm font-bold mr-2">
                  {post.username?.[0]}
                </div>
                <div>
                  <p className="font-semibold text-sm">{post.username}</p>
                  <p className="text-xs text-gray-500">{new Date(post.postedon).toLocaleString()}</p>
                </div>
              </div>

              {post.content && <p className="text-sm mb-3">{post.content}</p>}

              {post.mediaType === "image" && post.mediaUrl && (
                <img src={post.mediaUrl} alt="post" className="w-full rounded mb-3" />
              )}
              {post.mediaType === "video" && post.mediaUrl && (
                <video src={post.mediaUrl} controls className="w-full rounded mb-3" />
              )}

              {/* Actions */}
              <div className="flex gap-4 text-sm text-gray-600 mb-3">
                <button onClick={() => handleLike(post._id)} className="hover:text-blue-600">
                  ❤️ {post.likes.length} Likes
                </button>
                <button onClick={() => handleShare(post._id)} className="hover:text-green-600">
                  🔗 {post.shares} Shares
                </button>
              </div>

              {/* Comments */}
              <div className="space-y-2 mb-3">
                {post.comments.map((c: any, i: number) => (
                  <div key={i} className="bg-gray-50 rounded p-2 text-sm">
                    <span className="font-semibold">{c.username}: </span>{c.comment}
                  </div>
                ))}
              </div>

              {/* Add Comment */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  value={commentInputs[post._id] || ""}
                  onChange={(e) => setCommentInputs({ ...commentInputs, [post._id]: e.target.value })}
                  className="flex-1 border rounded p-2 text-sm"
                />
                <button
                  onClick={() => handleComment(post._id)}
                  className="bg-gray-200 px-3 py-2 rounded text-sm"
                >
                  Post
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}
import social from "../models/social.js";
import user from "../models/auth.js";

// Check posting limit based on friends
const checkPostingLimit = async (userId) => {
  const existingUser = await user.findById(userId);
  if (!existingUser) return { allowed: false, message: "User not found" };

  const friendsCount = existingUser.friends.length;

  // No friends = no posting
  if (friendsCount === 0) {
    return { allowed: false, message: "You need at least 1 friend to post!" };
  }

  const today = new Date();
  const lastPost = existingUser.lastPostDate ? new Date(existingUser.lastPostDate) : null;
  const isToday = lastPost &&
    lastPost.getDate() === today.getDate() &&
    lastPost.getMonth() === today.getMonth() &&
    lastPost.getFullYear() === today.getFullYear();

  const postsToday = isToday ? existingUser.postsToday : 0;

  // 1 friend = 1 post per day
  if (friendsCount === 1 && postsToday >= 1) {
    return { allowed: false, message: "You can only post once per day with 1 friend!" };
  }

  // 2 friends = 2 posts per day
  if (friendsCount === 2 && postsToday >= 2) {
    return { allowed: false, message: "You can only post twice per day with 2 friends!" };
  }

  // 10+ friends = unlimited
  return { allowed: true, postsToday, existingUser };
};

// Create post
export const createPost = async (req, res) => {
  const { userid, username, content, mediaUrl, mediaType } = req.body;
  try {
    const check = await checkPostingLimit(userid);
    if (!check.allowed) {
      return res.status(403).json({ message: check.message });
    }

    const newPost = await social.create({ userid, username, content, mediaUrl, mediaType });

    // Update post count
    const today = new Date();
    await user.findByIdAndUpdate(userid, {
      postsToday: check.postsToday + 1,
      lastPostDate: today,
    });

    res.status(200).json({ data: newPost });
  } catch (error) {
    console.log(error);
    res.status(500).json("something went wrong..");
  }
};

// Get all posts
export const getAllPosts = async (req, res) => {
  try {
    const posts = await social.find().sort({ postedon: -1 });
    res.status(200).json({ data: posts });
  } catch (error) {
    res.status(500).json("something went wrong..");
  }
};

// Like post
export const likePost = async (req, res) => {
  const { postId, userId } = req.body;
  try {
    const post = await social.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.likes.includes(userId)) {
      post.likes = post.likes.filter((id) => id !== userId);
    } else {
      post.likes.push(userId);
    }
    await post.save();
    res.status(200).json({ message: "Done!", likes: post.likes.length });
  } catch (error) {
    res.status(500).json("something went wrong..");
  }
};

// Comment on post
export const commentPost = async (req, res) => {
  const { postId, userid, username, comment } = req.body;
  try {
    const post = await social.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.comments.push({ userid, username, comment });
    await post.save();
    res.status(200).json({ message: "Comment added!", comments: post.comments });
  } catch (error) {
    res.status(500).json("something went wrong..");
  }
};

// Share post
export const sharePost = async (req, res) => {
  const { postId } = req.body;
  try {
    const post = await social.findByIdAndUpdate(
      postId,
      { $inc: { shares: 1 } },
      { new: true }
    );
    res.status(200).json({ message: "Shared!", shares: post.shares });
  } catch (error) {
    res.status(500).json("something went wrong..");
  }
};

// Add friend
export const addFriend = async (req, res) => {
  const { userId, friendId } = req.body;
  try {
    const existingUser = await user.findById(userId);
    if (existingUser.friends.includes(friendId)) {
      return res.status(400).json({ message: "Already friends!" });
    }
    await user.findByIdAndUpdate(userId, { $push: { friends: friendId } });
    await user.findByIdAndUpdate(friendId, { $push: { friends: userId } });
    res.status(200).json({ message: "Friend added!" });
  } catch (error) {
    res.status(500).json("something went wrong..");
  }
};
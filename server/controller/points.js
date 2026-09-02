import user from "../models/auth.js";
import question from "../models/question.js";

// Add 5 points when user answers a question
export const addAnswerPoints = async (req, res) => {
  const { userId } = req.body;
  try {
    await user.findByIdAndUpdate(userId, { $inc: { points: 5 } });
    res.status(200).json({ message: "5 points added for answering!" });
  } catch (error) {
    res.status(500).json("something went wrong..");
  }
};

// Upvote an answer + add 5 bonus points if reaches 5 upvotes
export const upvoteAnswer = async (req, res) => {
  const { questionId, answerId, userId } = req.body;
  try {
    const q = await question.findById(questionId);
    if (!q) return res.status(404).json({ message: "Question not found" });

    const answer = q.answer.id(answerId);
    if (!answer) return res.status(404).json({ message: "Answer not found" });

    if (answer.upvote.includes(userId)) {
      return res.status(400).json({ message: "Already upvoted" });
    }

    // Remove from downvote if exists
    answer.downvote = answer.downvote.filter((id) => id !== userId);
    answer.upvote.push(userId);
    await q.save();

    // If reaches 5 upvotes give bonus 5 points
    if (answer.upvote.length === 5) {
      await user.findByIdAndUpdate(answer.userid, { $inc: { points: 5 } });
    }

    res.status(200).json({ message: "Upvoted!", upvotes: answer.upvote.length });
  } catch (error) {
    console.log(error);
    res.status(500).json("something went wrong..");
  }
};

// Downvote an answer + deduct points
export const downvoteAnswer = async (req, res) => {
  const { questionId, answerId, userId } = req.body;
  try {
    const q = await question.findById(questionId);
    if (!q) return res.status(404).json({ message: "Question not found" });

    const answer = q.answer.id(answerId);
    if (!answer) return res.status(404).json({ message: "Answer not found" });

    if (answer.downvote.includes(userId)) {
      return res.status(400).json({ message: "Already downvoted" });
    }

    // Remove from upvote if exists
    answer.upvote = answer.upvote.filter((id) => id !== userId);
    answer.downvote.push(userId);
    await q.save();

    // Deduct 1 point
    await user.findByIdAndUpdate(answer.userid, { $inc: { points: -1 } });

    res.status(200).json({ message: "Downvoted!", downvotes: answer.downvote.length });
  } catch (error) {
    res.status(500).json("something went wrong..");
  }
};

// Transfer points
export const transferPoints = async (req, res) => {
  const { fromUserId, toUserId, points } = req.body;
  try {
    const fromUser = await user.findById(fromUserId);
    if (!fromUser) return res.status(404).json({ message: "User not found" });

    if (fromUser.points <= 10) {
      return res.status(400).json({
        message: "You need more than 10 points to transfer!",
      });
    }

    if (points > fromUser.points) {
      return res.status(400).json({ message: "Not enough points!" });
    }

    await user.findByIdAndUpdate(fromUserId, { $inc: { points: -points } });
    await user.findByIdAndUpdate(toUserId, { $inc: { points: points } });

    res.status(200).json({ message: `${points} points transferred successfully!` });
  } catch (error) {
    res.status(500).json("something went wrong..");
  }
};
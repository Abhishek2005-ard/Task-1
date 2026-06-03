import Post from '../models/Post.js';

export const getPosts = async (req, res) => {
  try {
    const posts = await Post.find().populate('likes', 'name email avatar').sort({ timestamp: -1 });
    res.status(200).json(posts);
  } catch (error) {
    console.error('Get Posts Error:', error);
    res.status(500).json({ error: 'Failed to retrieve public feed posts.' });
  }
};

export const createPost = async (req, res) => {
  try {
    const { content, image, isQuote } = req.body;

    if (!isQuote && !content?.trim() && !image) {
      return res.status(400).json({ error: 'Post must contain either text content or an image asset.' });
    }

    if (isQuote && !content?.trim()) {
      return res.status(400).json({ error: 'Quote card must contain quote text.' });
    }

    const newPost = new Post({
      userId: req.user._id,
      author: req.user.name,
      avatar: req.user.avatar,
      content: content ? content.trim() : '',
      image: image || null,
      isQuote: !!isQuote,
      likes: [],
      comments: []
    });

    const savedPost = await newPost.save();
    res.status(201).json(savedPost);

  } catch (error) {
    console.error('Create Post Error:', error);
    res.status(500).json({ error: 'Database failed to save post.' });
  }
};

export const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    const userId = req.user._id;
    const likeIndex = post.likes.indexOf(userId);

    if (likeIndex >= 0) {
      post.likes.splice(likeIndex, 1);
    } else {
      post.likes.push(userId);
    }

    await post.save();
    
    const populatedPost = await Post.findById(post._id).populate('likes', 'name email avatar');
    res.status(200).json({ likes: populatedPost.likes });

  } catch (error) {
    console.error('Toggle Like Error:', error);
    res.status(500).json({ error: 'Failed to toggle post like.' });
  }
};

export const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Comment text cannot be empty.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    const newComment = {
      userId: req.user._id,
      author: req.user.name,
      avatar: req.user.avatar,
      text: text.trim(),
      timestamp: new Date()
    };

    post.comments.push(newComment);
    await post.save();
    
    res.status(201).json(post.comments[post.comments.length - 1]);

  } catch (error) {
    console.error('Add Comment Error:', error);
    res.status(500).json({ error: 'Failed to add comment.' });
  }
};

export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    const postUserId = post.userId ? post.userId.toString() : '';
    const reqUserId = req.user._id ? req.user._id.toString() : '';

    if (postUserId !== reqUserId) {
      return res.status(403).json({ error: 'Unauthorized to delete this post.' });
    }

    await Post.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Post successfully deleted from MongoDB.' });

  } catch (error) {
    console.error('Delete Post Error:', error);
    res.status(500).json({ error: 'Failed to delete post.' });
  }
};

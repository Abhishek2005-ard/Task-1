import Post from '../models/Post.js';

// @desc    Get all posts for the public feed
// @route   GET /api/posts
// @access  Public
export const getPosts = async (req, res) => {
  try {
    const posts = await Post.find().populate('likes', 'name email avatar').sort({ timestamp: -1 });
    res.status(200).json(posts);
  } catch (error) {
    console.error('Get Posts Error:', error);
    res.status(500).json({ error: 'Failed to retrieve public feed posts.' });
  }
};

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
export const createPost = async (req, res) => {
  try {
    const { content, image, isQuote } = req.body;

    // Check that at least content or image is provided (not both empty)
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

// @desc    Toggle post like state
// @route   POST /api/posts/:id/like
// @access  Private
export const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    const userId = req.user._id;
    const likeIndex = post.likes.indexOf(userId);

    if (likeIndex >= 0) {
      // Already liked, remove the like
      post.likes.splice(likeIndex, 1);
    } else {
      // Not liked, add the like
      post.likes.push(userId);
    }

    await post.save();
    
    // Fetch and populate likes array
    const populatedPost = await Post.findById(post._id).populate('likes', 'name email avatar');
    res.status(200).json({ likes: populatedPost.likes });

  } catch (error) {
    console.error('Toggle Like Error:', error);
    res.status(500).json({ error: 'Failed to toggle post like.' });
  }
};

// @desc    Add a comment to a post
// @route   POST /api/posts/:id/comment
// @access  Private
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
    
    // Return the added comment or full comments list
    res.status(201).json(post.comments[post.comments.length - 1]);

  } catch (error) {
    console.error('Add Comment Error:', error);
    res.status(500).json({ error: 'Failed to add comment.' });
  }
};

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private
export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    // Verify authorship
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

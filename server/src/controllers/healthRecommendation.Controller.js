import HealthRecommendation from "../models/healthRecommendation.Model.js";
import User from "../models/userAuth.Model.js";
import VitalSign from "../models/userVitalSign.Model.js";
import { validateRecommendationLinks } from "../utils/validators.js";

// @desc    Create a health recommendation
// @route   POST /api/recommendations
// @access  Private
export const createRecommendation = async (req, res) => {
  try {
    const { category, title, details, steps, links, priority } = req.body;

    if (!category || !title || !details) {
      return res.status(400).json({
        success: false,
        message: "Category, title, and details are required.",
      });
    }

    if (links && links.length > 0) {
      const errors = validateRecommendationLinks(links);
      if (errors.length > 0) {
        return res
          .status(400)
          .json({ success: false, message: errors.join(", ") });
      }
    }

    const recommendation = await HealthRecommendation.create({
      user: req.user.id,
      category,
      title,
      details,
      steps: steps || [],
      links: links || [],
      priority: priority || "medium",
    });

    res.status(201).json({ success: true, data: recommendation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get recommendations (with optional filters)
// @route   GET /api/recommendations
// @access  Private
export const getRecommendations = async (req, res) => {
  try {
    const { category, status, priority } = req.query;
    const filter = { user: req.user.id };

    if (category) filter.category = category;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const recommendations = await HealthRecommendation.find(filter).sort({
      createdAt: -1,
    });

    res.json({ success: true, data: recommendations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark recommendation as completed or ignored
// @route   PATCH /api/recommendations/:id/status
// @access  Private
export const updateRecommendationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["pending", "completed", "ignored"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status.",
      });
    }

    const recommendation = await HealthRecommendation.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!recommendation) {
      return res
        .status(404)
        .json({ success: false, message: "Recommendation not found." });
    }

    recommendation.status = status;
    await recommendation.save();

    res.json({ success: true, data: recommendation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a recommendation
// @route   DELETE /api/recommendations/:id
// @access  Private
export const deleteRecommendation = async (req, res) => {
  try {
    const recommendation = await HealthRecommendation.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!recommendation) {
      return res
        .status(404)
        .json({ success: false, message: "Recommendation not found." });
    }

    await recommendation.deleteOne();

    res.json({ success: true, message: "Recommendation deleted successfully." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

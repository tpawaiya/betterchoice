const express = require('express');
const router = express.Router();
const axios = require('axios');
const auth = require('../middleware/auth');

// Get meal suggestions based on budget
router.get('/suggestions', auth, async (req, res) => {
  const { budget } = req.query;
  try {
    const response = await axios.get(
      'https://api.spoonacular.com/recipes/findByNutrients',
      {
        params: {
          apiKey: process.env.SPOONACULAR_API_KEY,
          maxCalories: 800,
          number: 6,
          random: true,
        }
      }
    );
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch meal suggestions' });
  }
});

module.exports = router;
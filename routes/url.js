const express = require('express');
const router = express.Router();
const urlController = require('../controllers/urlController');

router.post('/', urlController.generateShortUrl);
router.get('/:shortId', urlController.redirectToOriginalUrl);
router.get('/analytics/:shortId', urlController.getAnalytics);

module.exports = router;

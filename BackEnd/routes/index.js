var express = require('express');
var router = express.Router();

const { getPhoneList }  = require('../controllers/phoneController');

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Express' });
});

router.post('/search', getPhoneList);

module.exports = router;
